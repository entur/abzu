/*
 *  Licensed under the EUPL, Version 1.2 or – as soon they will be approved by
the European Commission - subsequent versions of the EUPL (the "Licence");
You may not use this work except in compliance with the Licence.
You may obtain a copy of the Licence at:

  https://joinup.ec.europa.eu/software/page/eupl

Unless required by applicable law or agreed to in writing, software
distributed under the Licence is distributed on an "AS IS" basis,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the Licence for the specific language governing permissions and
limitations under the Licence. */
import { configureStore } from "@reduxjs/toolkit";
import "@testing-library/jest-dom/vitest";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import type { ReactNode } from "react";
import { IntlProvider } from "react-intl";
import { Provider } from "react-redux";
import { describe, expect, test, vi } from "vitest";
import * as types from "../actions/Types";
import { AddAdjacentStopsDialog } from "../components/modern/Dialogs/AddAdjacentStopsDialog";
import { AddStopPlaceToParentDialog } from "../components/modern/Dialogs/AddStopPlaceToParentDialog";
import enMessages from "../static/lang/en.json";

/* The two dialogs that work on a multimodal stop's children. */

type AnyRecord = Record<string, any>;

const NORTH = "NSR:StopPlace:1";
const SOUTH = "NSR:StopPlace:2";
const EAST = "NSR:StopPlace:3";

const renderWithState = (children: ReactNode, state: AnyRecord) => {
  const actions: AnyRecord[] = [];
  const store = configureStore({
    reducer: () => state,
    middleware: (getDefault) =>
      getDefault({ serializableCheck: false, immutableCheck: false }).concat(
        () => (next: (action: unknown) => unknown) => (action: any) => {
          actions.push(action);
          return next(action);
        },
      ),
  });
  render(
    <Provider store={store}>
      <IntlProvider locale="en" messages={enMessages}>
        {children}
      </IntlProvider>
    </Provider>,
  );
  const payloadOf = (type: string) =>
    actions.find((action) => action.type === type)?.payload;
  return { payloadOf };
};

const button = (name: string) => screen.getByRole("button", { name });

describe("AddAdjacentStopsDialog", () => {
  const children = [
    {
      id: NORTH,
      name: "North",
      stopPlaceType: "onstreetBus",
      adjacentSites: [{ ref: SOUTH }],
    },
    { id: SOUTH, name: "South", stopPlaceType: "onstreetBus" },
    { id: EAST, name: "", stopPlaceType: "railStation", hasExpired: true },
  ];
  const open = (current: AnyRecord, fromStopPlaceId?: string) =>
    renderWithState(<AddAdjacentStopsDialog />, {
      user: {
        adjacentStopDialogOpen: true,
        adjacentStopDialogStopPlace: fromStopPlaceId,
      },
      stopPlace: { current },
    });

  const chooseFrom = (name: RegExp) => {
    fireEvent.mouseDown(screen.getByRole("combobox"));
    fireEvent.click(
      within(screen.getByRole("listbox")).getByRole("option", { name }),
    );
  };

  test("from the drawer: pick a stop, then connect it to another", () => {
    const { payloadOf } = open({ isParent: true, children });
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();

    chooseFrom(/North/);
    const [south, east] = screen.getAllByRole("radio");
    expect(south).toBeDisabled();
    expect(south).toBeChecked();
    expect(button(enMessages.connect_adjacent_confirm)).toBeDisabled();

    fireEvent.click(east);
    fireEvent.click(button(enMessages.connect_adjacent_confirm));
    expect(payloadOf(types.ADD_ADJACENT_SITE)).toEqual({
      stopPlaceId1: NORTH,
      stopPlaceId2: EAST,
    });
  });

  test("choosing another from-stop clears the chosen link", () => {
    open({ isParent: true, children });
    chooseFrom(/North/);
    fireEvent.click(screen.getAllByRole("radio")[1]);
    chooseFrom(/South/);
    expect(button(enMessages.connect_adjacent_confirm)).toBeDisabled();
  });

  test("from a child's map popup: its siblings are listed, not itself", () => {
    open({ id: SOUTH, parentStop: { children } }, SOUTH);
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(2);
    expect(screen.queryByText(SOUTH)).not.toBeInTheDocument();
  });

  test("a stop without siblings has nothing to connect to", () => {
    const { payloadOf } = open({ id: NORTH }, NORTH);
    expect(
      screen.getByText(enMessages.connect_to_adjacent_stop_no_options),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", {
        name: enMessages.connect_adjacent_confirm,
      }),
    ).not.toBeInTheDocument();

    fireEvent.click(button(enMessages.cancel));
    expect(payloadOf(types.ADD_ADJACENT_SITE)).toBeUndefined();
  });
});

describe("AddStopPlaceToParentDialog", () => {
  const nearby = (id: string, name: string, overrides: AnyRecord = {}) => ({
    id,
    name,
    stopPlaceType: "onstreetBus",
    location: [60, 10],
    permissions: { canEdit: true },
    ...overrides,
  });

  const open = (
    neighbourStops: AnyRecord[] | undefined,
    handleConfirm: (ids: string[]) => void | Promise<unknown> = vi.fn(),
  ) => {
    const handleClose = vi.fn();
    renderWithState(
      <AddStopPlaceToParentDialog
        open
        handleClose={handleClose}
        handleConfirm={handleConfirm}
      />,
      { stopPlace: { current: { location: [60, 10] }, neighbourStops } },
    );
    return { handleClose };
  };

  test("attaches the ticked stops; expired stops aren't offered", async () => {
    const handleConfirm = vi.fn();
    open(
      [
        nearby(NORTH, "North"),
        nearby(SOUTH, ""),
        nearby(EAST, "East", { hasExpired: true }),
      ],
      handleConfirm,
    );
    expect(screen.queryByText("East")).not.toBeInTheDocument();
    expect(button(enMessages.attach)).toBeDisabled();

    const [north, south] = screen.getAllByRole("checkbox");
    fireEvent.click(north);
    fireEvent.click(south);
    fireEvent.click(north);
    fireEvent.click(button(enMessages.attach));

    await waitFor(() => expect(south).not.toBeChecked());
    expect(handleConfirm).toHaveBeenCalledWith([SOUTH]);
  });

  test("a failed lookup keeps the choice and says why (WB10)", async () => {
    open([nearby(NORTH, "North")], () => Promise.reject(new Error("down")));
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(button(enMessages.attach));

    expect(
      await screen.findByText(enMessages.add_children_failed),
    ).toBeInTheDocument();
    expect(screen.getByRole("checkbox")).toBeChecked();
    expect(button(enMessages.attach)).toBeEnabled();
  });

  test("says so when no stop is near, and Cancel closes", () => {
    const { handleClose } = open(undefined);
    expect(screen.getByText(enMessages.no_stops_nearby)).toBeInTheDocument();
    fireEvent.click(button(enMessages.cancel));
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
