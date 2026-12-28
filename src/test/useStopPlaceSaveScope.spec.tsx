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

import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";

const STOP_ID = "NSR:StopPlace:1";
const SAVED_STOP_ID = "NSR:StopPlace:1-saved";

const calls: string[] = [];
const state = {
  stopPlace: {
    pathLink: [],
    originalPathLink: [],
    originalCurrent: undefined as unknown,
    showExpiredStops: false,
  },
};

vi.mock("../actions/TiamatActions.modern", () => ({
  deleteParking: (id: string) => ({ step: `deleteParking ${id}` }),
  deleteQuay: () => ({ step: "deleteQuay" }),
  getNeighbourStops: () => ({ step: "neighbours" }),
  getStopPlaceVersions: (id: string) => ({ step: `versions ${id}` }),
  getStopPlaceWithAll: (id: string) => ({ step: `reload ${id}` }),
  saveParking: () => ({ step: "saveParking" }),
  savePathLink: () => ({ step: "savePathLink" }),
  saveStopPlaceBasedOnType: () => ({ step: "saveStop" }),
}));
vi.mock("../models/modernParkingSave", () => ({
  toModernParkingVariables: () => ({}),
}));
vi.mock("../store/hooks", () => ({
  useAppDispatch:
    () =>
    (action: { step: string }): Promise<unknown> => {
      calls.push(action.step);
      return Promise.resolve(
        action.step === "saveStop" ? SAVED_STOP_ID : undefined,
      );
    },
  useAppSelector: (selector: (rootState: typeof state) => unknown) =>
    selector(state),
}));

const { useStopPlaceSave } =
  await import("../components/modern/EditStopPage/hooks/useStopPlaceSave");

const parking = (name: string) => ({ id: "NSR:Parking:1", name });
const savedStop = {
  id: STOP_ID,
  name: "Stop",
  stopPlaceType: "onstreetBus",
  quays: [],
  parking: [parking("Old")],
};

const save = async (stopPlace: unknown) => {
  const onClose = vi.fn();
  const { result } = renderHook(() =>
    useStopPlaceSave(stopPlace, null, onClose, vi.fn()),
  );
  await result.current({ comment: "" });
  expect(onClose).toHaveBeenCalledOnce();
};

describe("useStopPlaceSave: which mutations it sends", () => {
  beforeEach(() => {
    calls.length = 0;
    state.stopPlace.originalCurrent = savedStop;
  });

  test("sends no stop place mutation when only a parking changed", async () => {
    await save({ ...savedStop, parking: [parking("New")] });
    expect(calls).not.toContain("saveStop");
    expect(calls).toContain("saveParking");
    expect(calls).toContain(`reload ${STOP_ID}`);
  });

  test("sends the stop place mutation when the stop changed", async () => {
    await save({ ...savedStop, name: "Renamed" });
    expect(calls).toContain("saveStop");
    expect(calls.indexOf("saveStop")).toBeLessThan(
      calls.indexOf("saveParking"),
    );
    expect(calls).toContain(`reload ${SAVED_STOP_ID}`);
  });

  test("sends both when the stop and a parking changed", async () => {
    await save({ ...savedStop, name: "Renamed", parking: [parking("New")] });
    expect(calls).toContain("saveStop");
    expect(calls).toContain("saveParking");
  });
});
