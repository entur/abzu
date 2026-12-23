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
import { act, renderHook } from "@testing-library/react";
import type { PropsWithChildren } from "react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, test, vi } from "vitest";
import * as types from "../actions/Types";
import { MutationErrorCodes } from "../models/ErrorCodes";
import legacyStopPlaceReducer from "../reducers/stopPlaceReducer";

/* A stop save whose parking is refused, run against the real reducer: only
   the server's answers are faked. */

const STOP_ID = "NSR:StopPlace:1";
const SAVED_QUAY_ID = "NSR:Quay:1";
const NEW_QUAY_ID = "NSR:Quay:2";
const PARKING_ID = "NSR:Parking:1";
const COMMENT = { comment: "test" };

type AnyRecord = Record<string, any>;
interface SentMutation {
  operation: string;
  variables: AnyRecord;
}

const sent: SentMutation[] = [];
const server = { refuseParking: false };

const serverStop = (): AnyRecord => ({
  __typename: "StopPlace",
  id: STOP_ID,
  name: { value: "Stop" },
  stopPlaceType: "onstreetBus",
  transportMode: "bus",
  geometry: { coordinates: [[10, 60]] },
  quays: [SAVED_QUAY_ID, NEW_QUAY_ID].map((id) => ({
    id,
    geometry: { coordinates: [[10, 60]] },
  })),
});

const answers: Record<string, () => AnyRecord> = {
  mutateStopPlace: () => ({ mutateStopPlace: [serverStop()] }),
  mutateParking: () => {
    if (server.refuseParking) throw new Error("refused");
    return { mutateParking: [] };
  },
};

vi.mock("../graphql/clients", () => ({
  getTiamatClient: () => ({
    mutate: async ({
      mutation,
      variables,
    }: {
      mutation: AnyRecord;
      variables: AnyRecord;
    }) => {
      const operation: string = mutation.definitions[0].name.value;
      sent.push({ operation, variables: structuredClone(variables) });
      return { data: answers[operation]() };
    },
  }),
}));

const reloads: string[] = [];
vi.mock("../actions/TiamatActions.modern", () => {
  const reload = (name: string) => (id: string) => async () => {
    reloads.push(`${name} ${id}`);
  };
  return {
    getStopPlaceVersions: reload("versions"),
    getNeighbourStops: reload("neighbours"),
    getStopPlaceWithAll: reload("stop"),
  };
});

const showNotice = vi.fn();
vi.mock("../components/modern/Shared/Notice", () => ({
  useNotice: () => showNotice,
}));

const { useStopPlaceSave } =
  await import("../components/modern/EditStopPage/hooks/useStopPlaceSave");

const newParking = (name: string): AnyRecord => ({
  name,
  location: [60, 10],
  parkingVehicleTypes: ["car"],
  totalCapacity: 1,
});

const draftOf = (overrides: AnyRecord): AnyRecord => ({
  name: "Stop",
  stopPlaceType: "onstreetBus",
  transportMode: "bus",
  location: [60, 10],
  quays: [
    { id: SAVED_QUAY_ID, location: [60, 10] },
    { publicCode: "new", location: [60, 10] },
  ],
  parking: [newParking("wrong")],
  ...overrides,
});

const savedOriginal = {
  id: STOP_ID,
  name: "Stop",
  quays: [{ id: SAVED_QUAY_ID, location: [60, 10] }],
  parking: [{ id: PARKING_ID, name: "deleted in the draft" }],
};

const NAVIGATION_ACTION = "@@router/CALL_HISTORY_METHOD";

const setUp = (route: string, draft: AnyRecord, original: AnyRecord | null) => {
  const stopPlaceReducer = legacyStopPlaceReducer as (
    state: any,
    action: any,
  ) => any;
  const navigations: unknown[][] = [];
  const store = configureStore({
    reducer: combineReducers({
      stopPlace: stopPlaceReducer,
      user: () => ({ auth: {} }),
    }),
    preloadedState: {
      stopPlace: {
        ...stopPlaceReducer(undefined, { type: "@@INIT" }),
        current: draft,
        originalCurrent: original,
        pathLink: [],
        originalPathLink: [],
        stopHasBeenModified: true,
      },
    } as any,
    middleware: (getDefault) =>
      getDefault({ serializableCheck: false, immutableCheck: false }).concat(
        () => (next: (action: unknown) => unknown) => (action: any) => {
          if (action.type === NAVIGATION_ACTION) {
            navigations.push(action.payload.args);
          }
          return next(action);
        },
      ),
  });
  const wrapper = ({ children }: PropsWithChildren) => (
    <Provider store={store}>
      <MemoryRouter initialEntries={[`/stop_place/${route}`]}>
        <Routes>
          <Route path="/stop_place/:stopId" element={children} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
  const editor = () => (store.getState() as any).stopPlace;
  const closeDialog = vi.fn();
  const { result, rerender } = renderHook(
    () => useStopPlaceSave(editor().current, null, closeDialog, vi.fn()),
    { wrapper },
  );
  const save = async (): Promise<unknown> => {
    let error: unknown;
    await act(async () => {
      await result.current(COMMENT).catch((reason) => {
        error = reason;
      });
    });
    rerender();
    return error;
  };
  const edit = (type: string, payload?: unknown) => {
    act(() => {
      store.dispatch({ type, payload });
    });
    rerender();
  };
  return { save, editor, edit, closeDialog, navigations };
};

const operations = () => sent.map(({ operation }) => operation);

beforeEach(() => {
  sent.length = 0;
  reloads.length = 0;
  showNotice.mockClear();
  server.refuseParking = true;
  (window as any).config = { defaultLanguageCode: "nor" };
  answers.deleteParking = () => ({ deleteParking: true });
});

describe("a saved stop whose parking is refused", () => {
  const start = () =>
    setUp(STOP_ID, draftOf({ id: STOP_ID }), {
      ...savedOriginal,
      parking: [],
    });

  test("takes over the new quay's id and keeps the parking unsaved", async () => {
    const { save, editor, closeDialog } = start();

    expect(await save()).toEqual({
      code: MutationErrorCodes.ERROR_PARKING,
      cause: expect.objectContaining({ message: "refused" }),
    });

    expect(editor().current.quays.map((quay: AnyRecord) => quay.id)).toEqual([
      SAVED_QUAY_ID,
      NEW_QUAY_ID,
    ]);
    expect(editor().current.parking).toEqual([newParking("wrong")]);
    expect(editor().originalCurrent.parking).toEqual([]);
    expect(editor().stopHasBeenModified).toBe(true);
    expect(closeDialog).not.toHaveBeenCalled();
    expect(showNotice).not.toHaveBeenCalled();
  });

  test("a retry with corrected parking sends only the parking", async () => {
    const { save, editor, edit } = start();
    await save();
    edit(types.CHANGED_PARKING_NAME, { index: 0, name: "right" });
    server.refuseParking = false;
    sent.length = 0;

    expect(await save()).toBeUndefined();

    expect(operations()).toEqual(["mutateParking"]);
    expect(sent[0].variables.Parking[0].name.value).toBe("right");
    expect(editor().stopHasBeenModified).toBe(false);
    expect(reloads).toContain(`stop ${STOP_ID}`);
  });

  test("a retry after another stop edit sends the quays with their ids", async () => {
    const { save, edit } = start();
    await save();
    edit(types.CHANGED_STOP_DESCRIPTION, "x");
    server.refuseParking = false;
    sent.length = 0;

    await save();

    expect(operations()).toEqual(["mutateStopPlace", "mutateParking"]);
    expect(sent[0].variables.quays.map((quay: AnyRecord) => quay.id)).toEqual([
      SAVED_QUAY_ID,
      NEW_QUAY_ID,
    ]);
  });
});

test("a parking deleted before the failure doesn't come back with Discard", async () => {
  const { save, editor, edit } = setUp(
    STOP_ID,
    draftOf({ id: STOP_ID }),
    savedOriginal,
  );
  await save();

  edit(types.RESTORED_TO_ORIGINAL_STOP_PLACE);

  expect(editor().current.parking).toEqual([]);
});

describe("a new stop whose parking is refused", () => {
  test("keeps the parking, saves it on retry and moves off /new", async () => {
    const draft = draftOf({ isNewStop: true, quays: [] });
    const { save, editor, navigations } = setUp("new", draft, draft);

    expect(await save()).toEqual({
      code: MutationErrorCodes.ERROR_PARKING,
      cause: expect.objectContaining({ message: "refused" }),
    });
    expect(editor().current.id).toBe(STOP_ID);
    expect(editor().current.parking).toEqual([newParking("wrong")]);
    expect(navigations).toEqual([]);

    server.refuseParking = false;
    sent.length = 0;
    expect(await save()).toBeUndefined();

    expect(operations()).toEqual(["mutateParking"]);
    expect(sent[0].variables.Parking[0].parentSiteRef).toBe(STOP_ID);
    expect(navigations).toHaveLength(1);
    expect(navigations[0][0]).toContain(STOP_ID);
  });

  test("the first save is always sent", async () => {
    const draft = draftOf({ isNewStop: true, parking: [] });
    const { save } = setUp("new", draft, draft);

    expect(await save()).toBeUndefined();

    expect(operations()).toEqual(["mutateStopPlace"]);
  });
});
