import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { ReactElement } from "react";
import { IntlProvider } from "react-intl";
import { Provider } from "react-redux";
import { beforeEach, describe, expect, test, vi } from "vitest";
import * as types from "../actions/Types";
import Covered from "../components/EditStopPage/Facility/Covered";
import PlatformDimensions from "../components/EditStopPage/Facility/PlatformDimensions";
import Quay from "../models/Quay";
import mapToQueryVariables from "../modelUtils/mapToQueryVariables";
import stopPlaceReducer from "../reducers/stopPlaceReducer";
import enMessages from "../static/lang/en.json";

const PROPERTIES = {
  covered: "outdoors",
  platformHeight: 0.18,
  length: 24.5,
  width: 2.75,
};

const dispatch = vi.fn();
const fakeStore = {
  dispatch,
  getState: () => ({}),
  subscribe: () => () => {},
};

const renderRow = (row: ReactElement) =>
  render(
    <Provider store={fakeStore as never}>
      <IntlProvider locale="en" messages={enMessages}>
        {row}
      </IntlProvider>
    </Provider>,
  );

const lastPayload = () => {
  const inner = vi.fn();
  dispatch.mock.calls[dispatch.mock.calls.length - 1][0](inner);
  return inner.mock.calls[0][0].payload;
};

describe("quay physical properties", () => {
  beforeEach(() => dispatch.mockClear());

  test("survive the trip from Tiamat to the client and back", () => {
    const client = new (Quay as any)({
      id: "NSR:Quay:1",
      ...PROPERTIES,
    }).toClient();
    expect(client).toMatchObject(PROPERTIES);
    expect(mapToQueryVariables.mapQuayToVariables(client)).toMatchObject(
      PROPERTIES,
    );
  });

  test("are sent as null when empty, so that a value can be cleared", () => {
    expect(
      mapToQueryVariables.mapQuayToVariables({ id: "NSR:Quay:1" } as any),
    ).toMatchObject({
      covered: null,
      platformHeight: null,
      length: null,
      width: null,
    });
  });

  test("reducer changes only the quay at the given index", () => {
    const state = { current: { quays: [{ id: "1" }, { id: "2" }] } };
    const next = (stopPlaceReducer as any)(state, {
      type: types.CHANGED_QUAY_PHYSICAL_PROPERTY,
      payload: { property: "platformHeight", value: 0.18, index: 1 },
    });
    expect(next.current.quays).toEqual([
      { id: "1" },
      { id: "2", platformHeight: 0.18 },
    ]);
    expect(next.stopHasBeenModified).toBe(true);
    expect(state.current.quays[1]).toEqual({ id: "2" });
  });

  test("dimension fields show values and dispatch numbers or null", () => {
    renderRow(
      <PlatformDimensions
        entity={PROPERTIES as any}
        entityType="quay"
        disabled={false}
        index={1}
      />,
    );
    const height = screen.getByLabelText("Platform height (m)");
    expect(height).toHaveValue(0.18);
    expect(screen.getByLabelText("Platform length (m)")).toHaveValue(24.5);
    expect(screen.getByLabelText("Platform width (m)")).toHaveValue(2.75);

    fireEvent.change(height, { target: { value: "0.2" } });
    expect(lastPayload()).toEqual({
      property: "platformHeight",
      value: 0.2,
      index: 1,
    });

    fireEvent.change(height, { target: { value: "" } });
    expect(lastPayload().value).toBeNull();
  });

  test("covered menu stores the unknown choice as no value", () => {
    renderRow(
      <Covered
        entity={PROPERTIES as any}
        entityType="quay"
        disabled={false}
        index={0}
      />,
    );
    fireEvent.click(screen.getByRole("button"));
    fireEvent.click(screen.getByRole("menuitem", { name: "Indoors" }));
    expect(lastPayload()).toEqual({
      property: "covered",
      value: "indoors",
      index: 0,
    });

    fireEvent.click(screen.getByRole("button", { hidden: true }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Covering unknown" }));
    expect(lastPayload().value).toBeNull();
  });
});
