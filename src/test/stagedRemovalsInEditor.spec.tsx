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
import { combineReducers, configureStore } from "@reduxjs/toolkit";
import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { IntlProvider } from "react-intl";
import { Provider } from "react-redux";
import { describe, expect, test, vi } from "vitest";
import { BoardingPositionsTab } from "../components/modern/EditStopPage/components/BoardingPositionsTab";
import { KeyValuesTab } from "../components/modern/EditStopPage/components/KeyValuesTab";
import { ParkingSection } from "../components/modern/EditStopPage/components/ParkingSection";
import { QuaysSection } from "../components/modern/EditStopPage/components/QuaysSection";
import type { KeyValuesOrigin } from "../components/modern/EditStopPage/hooks/useKeyValueForm";
import { useQuayTabDirty } from "../components/modern/EditStopPage/hooks/useQuayTabDirty";
import mapReducer from "../reducers/mapReducer";
import legacyStopPlaceReducer from "../reducers/stopPlaceReducer";
import userReducer from "../reducers/userReducer";
import enMessages from "../static/lang/en.json";
import { useAppSelector } from "../store/hooks";

/* The journey planner is asked whether a removed quay is still in use. */
vi.mock("../graphql/OTP/actions", () => ({
  checkQuayUsage: async () => ({ data: {} }),
}));

/* W3: remove and Restore through the real reducer, so the tests check what
   the draft holds afterwards and not only that something was dispatched. */

type AnyRecord = Record<string, any>;

const savedStop = (): AnyRecord => ({
  id: "NSR:StopPlace:1",
  name: "Test stop",
  keyValues: [
    { key: "imported-id", values: ["X:1", "X:2"] },
    { key: "note", values: ["a"] },
  ],
  importedId: ["X:1", "X:2"],
  quays: [
    {
      id: "NSR:Quay:1",
      publicCode: "1",
      keyValues: [{ key: "quay-note", values: ["q"] }],
      boardingPositions: [
        { id: "NSR:BoardingPosition:1", publicCode: "A" },
        { id: "NSR:BoardingPosition:2" },
      ],
    },
    { id: "NSR:Quay:2", publicCode: "2" },
  ],
  parking: [
    { id: "NSR:Parking:1", name: "North", parkingType: "parkAndRide" },
    { id: "NSR:Parking:2", name: "South", parkingType: "parkAndRide" },
  ],
});

const buildStore = (
  draft: AnyRecord,
  original: AnyRecord | null,
  elementStatusDisplay: string,
) => {
  const stopPlaceReducer = legacyStopPlaceReducer as (
    state: any,
    action: any,
  ) => any;
  return configureStore({
    reducer: combineReducers({
      stopPlace: stopPlaceReducer,
      user: userReducer as any,
      mapUtils: mapReducer as any,
    }),
    preloadedState: {
      stopPlace: {
        ...stopPlaceReducer(undefined, { type: "@@INIT" }),
        current: draft,
        originalCurrent: original,
        stopHasBeenModified: false,
      },
      user: {
        ...(userReducer as any)(undefined, { type: "@@INIT" }),
        elementStatusDisplay,
      },
    } as any,
    middleware: (getDefault) =>
      getDefault({ serializableCheck: false, immutableCheck: false }),
  });
};

const renderWithStop = (
  children: ReactNode,
  {
    draft = savedStop(),
    original = savedStop() as AnyRecord | null,
    elementStatusDisplay = "dot",
  } = {},
) => {
  const store = buildStore(draft, original, elementStatusDisplay);
  render(
    <Provider store={store}>
      <IntlProvider locale="en" messages={enMessages}>
        {children}
      </IntlProvider>
    </Provider>,
  );
  const stopPlaceState = () => (store.getState() as any).stopPlace;
  return {
    draft: () => stopPlaceState().current as AnyRecord,
    isModified: () => stopPlaceState().stopHasBeenModified as boolean,
    focused: () => (store.getState() as any).mapUtils.focusedElement,
  };
};

const useDraft = (): AnyRecord =>
  useAppSelector((state) => state.stopPlace.current as any);

const button = (name: string) => screen.getByRole("button", { name });
const buttons = (name: string) => screen.queryAllByRole("button", { name });

describe("boarding positions of a quay", () => {
  const Tab = ({ canEdit = true }) => (
    <BoardingPositionsTab
      quay={useDraft().quays[0]}
      quayIndex={0}
      canEdit={canEdit}
    />
  );

  test("a removed one stays listed, and Restore makes the draft clean again", () => {
    const { draft, isModified } = renderWithStop(<Tab />);
    fireEvent.click(buttons(enMessages.remove_boarding_position)[0]);

    expect(draft().quays[0].boardingPositions).toEqual([
      { id: "NSR:BoardingPosition:2" },
    ]);
    expect(screen.getByText("Public code: A")).toBeInTheDocument();
    expect(screen.getByText("NSR:BoardingPosition:1")).toBeInTheDocument();
    expect(isModified()).toBe(true);

    fireEvent.click(button(enMessages.restore));
    expect(draft()).toEqual(savedStop());
    expect(isModified()).toBe(false);
    expect(buttons(enMessages.restore)).toHaveLength(0);
  });

  test("a removed one without a public code shows a dash", () => {
    renderWithStop(<Tab />);
    fireEvent.click(buttons(enMessages.remove_boarding_position)[1]);
    expect(screen.getByText("Public code: –")).toBeInTheDocument();
  });

  test("the public code is cut to three characters", () => {
    const { draft } = renderWithStop(<Tab />);
    const [first] = screen.getAllByLabelText(enMessages.publicCode);
    fireEvent.change(first, { target: { value: "ABCDE" } });
    expect(draft().quays[0].boardingPositions[0].publicCode).toBe("ABC");
  });

  test("read-only: no remove, no Restore and locked fields", () => {
    const draft = savedStop();
    draft.quays[0].boardingPositions.shift();
    renderWithStop(<Tab canEdit={false} />, { draft });
    expect(
      screen.getByText(enMessages.element_status_deleted),
    ).toBeInTheDocument();
    expect(buttons(enMessages.restore)).toHaveLength(0);
    expect(buttons(enMessages.remove_boarding_position)).toHaveLength(0);
    expect(screen.getByLabelText(enMessages.publicCode)).toBeDisabled();
  });

  test("a new quay has nothing to restore and says so when empty", () => {
    const draft = { ...savedStop(), quays: [{ publicCode: "new" }] };
    renderWithStop(<Tab />, { draft });
    expect(
      screen.getByText(enMessages.no_boarding_positions),
    ).toBeInTheDocument();
  });
});

describe("key-values", () => {
  const STOP: KeyValuesOrigin = { type: "stopPlace", index: 0 };
  const FIRST_QUAY: KeyValuesOrigin = { type: "quay", index: 0 };

  const Tab = ({ origin = STOP, disabled = false }) => {
    const draft = useDraft();
    const target = origin.type === "quay" ? draft.quays[origin.index] : draft;
    return (
      <KeyValuesTab
        keyValues={target.keyValues ?? []}
        disabled={disabled}
        origin={origin}
      />
    );
  };

  test("restoring the stop's imported ids brings back the key and the ids", () => {
    const { draft, isModified } = renderWithStop(<Tab />);
    fireEvent.click(buttons(enMessages.remove)[0]);

    expect(draft().importedId).toEqual([]);
    expect(screen.getByText("X:1, X:2")).toBeInTheDocument();

    fireEvent.click(button(enMessages.restore));
    expect(draft()).toEqual(savedStop());
    expect(isModified()).toBe(false);
  });

  test("a quay's key is restored on that quay, not on the stop", () => {
    const { draft } = renderWithStop(<Tab origin={FIRST_QUAY} />);
    fireEvent.click(button(enMessages.remove));
    expect(draft().quays[0].keyValues).toEqual([]);

    fireEvent.click(button(enMessages.restore));
    expect(draft()).toEqual(savedStop());
  });

  test("read-only: a removed key is shown without Restore", () => {
    const draft = { ...savedStop(), keyValues: [] };
    renderWithStop(<Tab disabled />, { draft });
    expect(screen.getByText("note")).toBeInTheDocument();
    expect(buttons(enMessages.restore)).toHaveLength(0);
  });

  test("a new quay without keys shows the empty text", () => {
    const draft = { ...savedStop(), quays: [{ publicCode: "new" }] };
    renderWithStop(<Tab origin={FIRST_QUAY} />, { draft });
    expect(screen.getByText(enMessages.key_values_no)).toBeInTheDocument();
  });

  test("Edit opens the form with the key's own values", () => {
    renderWithStop(<Tab />);
    fireEvent.click(buttons(enMessages.edit)[1]);
    expect(screen.getByDisplayValue("note")).toBeDisabled();
    expect(screen.getByDisplayValue("a")).toBeInTheDocument();
  });
});

describe("quay and parking lists", () => {
  const withoutFirst = (list: "quays" | "parking") => {
    const draft = savedStop();
    draft[list].shift();
    return draft;
  };
  const listProps = {
    canEdit: true,
    expanded: true,
    onExpandedChange: vi.fn(),
  };

  test("Restore puts a removed quay back in first place", () => {
    const Section = () => (
      <QuaysSection
        {...listProps}
        quays={useDraft().quays}
        onRemoveQuay={vi.fn()}
        onNavigateToQuay={vi.fn()}
      />
    );
    const { draft } = renderWithStop(<Section />, {
      draft: withoutFirst("quays"),
    });
    fireEvent.click(button(enMessages.restore));
    expect(draft()).toEqual(savedStop());
  });

  test("Restore puts a removed parking back in first place", () => {
    const Section = () => (
      <ParkingSection
        {...listProps}
        parking={useDraft().parking}
        onRemoveParking={vi.fn()}
        onNavigateToParking={vi.fn()}
      />
    );
    const { draft } = renderWithStop(<Section />, {
      draft: withoutFirst("parking"),
    });
    fireEvent.click(button(enMessages.restore));
    expect(draft()).toEqual(savedStop());
  });

  test("rows report their place in the draft, not in the saved list", () => {
    const onNavigateToParking = vi.fn();
    const onRemoveParking = vi.fn();
    const draft = withoutFirst("parking");
    renderWithStop(
      <ParkingSection
        {...listProps}
        parking={draft.parking}
        onRemoveParking={onRemoveParking}
        onNavigateToParking={onNavigateToParking}
      />,
      { draft },
    );
    fireEvent.click(screen.getByText("South"));
    fireEvent.click(button(enMessages.remove_parking));
    expect(onNavigateToParking).toHaveBeenCalledWith(0);
    expect(onRemoveParking).toHaveBeenCalledWith(0);
  });

  test("closing a list clears the map focus; an empty list says so", () => {
    const onExpandedChange = vi.fn();
    const { focused } = renderWithStop(
      <>
        <QuaysSection
          {...listProps}
          quays={[]}
          onExpandedChange={onExpandedChange}
          onRemoveQuay={vi.fn()}
          onNavigateToQuay={vi.fn()}
        />
        <ParkingSection
          {...listProps}
          parking={[]}
          onExpandedChange={onExpandedChange}
          onRemoveParking={vi.fn()}
          onNavigateToParking={vi.fn()}
        />
      </>,
      { draft: { id: "NSR:StopPlace:1" }, original: null },
    );
    expect(screen.getByText(enMessages.no_quays)).toBeInTheDocument();
    expect(screen.getByText(enMessages.no_parking)).toBeInTheDocument();

    fireEvent.click(screen.getByText(enMessages.quays, { selector: "h6" }));
    fireEvent.click(screen.getByText(enMessages.parking, { selector: "h6" }));
    expect(onExpandedChange).toHaveBeenNthCalledWith(1, false);
    expect(onExpandedChange).toHaveBeenNthCalledWith(2, false);
    expect(focused().index).toBe(-1);
  });
});

describe("unsaved dots on the quay tabs", () => {
  const Probe = ({ index = 0 }) => {
    const isTabDirty = useQuayTabDirty(index);
    return (
      <ul>
        <li>positions {String(isTabDirty(["boardingPositions"]))}</li>
        <li>rest {String(isTabDirty())}</li>
      </ul>
    );
  };
  const shown = () =>
    within(screen.getByRole("list"))
      .getAllByRole("listitem")
      .map((item) => item.textContent);

  test("only the tab that holds the change is marked", () => {
    const draft = savedStop();
    draft.quays[0].boardingPositions.shift();
    renderWithStop(<Probe />, { draft });
    expect(shown()).toEqual(["positions true", "rest false"]);
  });

  test("no dots when the setting is off", () => {
    const draft = { ...savedStop(), quays: [{ publicCode: "new" }] };
    renderWithStop(<Probe />, { draft, elementStatusDisplay: "off" });
    expect(shown()).toEqual(["positions false", "rest false"]);
  });

  test("an unchanged quay has no dots", () => {
    renderWithStop(<Probe />);
    expect(shown()).toEqual(["positions false", "rest false"]);
  });

  test("a new quay counts as unsaved", () => {
    const draft = { ...savedStop(), quays: [{ publicCode: "new" }] };
    renderWithStop(<Probe />, { draft });
    expect(shown()).toEqual(["positions false", "rest true"]);
  });
});
