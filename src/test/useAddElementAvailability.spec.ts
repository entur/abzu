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

import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";

const control = {
  canEditStop: false,
  allowedAtLocation: true,
  rejectAreaCheck: false,
  stop: undefined as unknown,
};
const asked: Array<[number, number]> = [];
const state = {
  user: { auth: { isAuthenticated: true as boolean | undefined } },
  mapUtils: { focusedElement: undefined },
};

vi.mock("../actions/StopPlaceActions.modern", () => ({
  fetchCanEditAt: (position: [number, number]) => {
    asked.push(position);
    return control.rejectAreaCheck
      ? Promise.reject(new Error("permissions failed"))
      : Promise.resolve(control.allowedAtLocation);
  },
}));
const dispatch = (promise: Promise<boolean>) => promise;
vi.mock("../store/hooks", () => ({
  useAppDispatch: () => dispatch,
  useAppSelector: (selector: (rootState: typeof state) => unknown) =>
    selector(state),
}));
vi.mock("../components/modern/Shared/hooks/useDrawerOpen", () => ({
  useDrawerOpen: () => ({ isDrawerOpen: false }),
}));
vi.mock("../components/modern/Shared/hooks/useDrawerWidth", () => ({
  useDrawerWidth: () => 400,
}));
vi.mock("../components/modern/Shared/StopStatus", () => ({
  useIsViewingOlderVersion: () => false,
}));
vi.mock("../components/modern/Map/hooks/useCanEditOnMap", () => ({
  useCanEditOnMap: () => control.canEditStop,
}));
vi.mock("../components/modern/Map/hooks/useIsEditingGroup", () => ({
  useIsEditingGroup: () => false,
}));
vi.mock("../components/modern/Map/hooks/useMapCurrentStop", () => ({
  useMapCurrentStop: () => control.stop,
}));

const { useAddElementAvailability } =
  await import("../components/modern/Map/controls/hooks/useAddElementAvailability");

const openStop = { id: "NSR:StopPlace:1", location: [60.1, 24.9] };

describe("useAddElementAvailability: parking-only + for a read-only stop", () => {
  beforeEach(() => {
    asked.length = 0;
    control.canEditStop = false;
    control.allowedAtLocation = true;
    control.rejectAreaCheck = false;
    control.stop = openStop;
    state.user.auth.isAuthenticated = true;
  });

  test("asks again when the user logs in with the same stop open", async () => {
    state.user.auth.isAuthenticated = false;
    const { result, rerender } = renderHook(() => useAddElementAvailability());
    await Promise.resolve();
    expect(asked).toEqual([]);
    expect(result.current.canAddOnlyParking).toBe(false);

    state.user.auth.isAuthenticated = true;
    rerender();
    await waitFor(() => expect(result.current.canAddOnlyParking).toBe(true));
    expect(asked).toEqual([[60.1, 24.9]]);
  });

  test("shows the + for parking when the edit area covers the stop's location", async () => {
    const { result } = renderHook(() => useAddElementAvailability());
    await waitFor(() => expect(result.current.canAddOnlyParking).toBe(true));
    expect(result.current.isAvailable).toBe(true);
    expect(asked).toEqual([[60.1, 24.9]]);
  });

  test("hides the + while the area check is pending", async () => {
    const { result } = renderHook(() => useAddElementAvailability());
    expect(result.current.canAddOnlyParking).toBe(false);
    expect(result.current.isAvailable).toBe(false);
    await waitFor(() => expect(result.current.canAddOnlyParking).toBe(true));
  });

  test("hides the + when the edit area does not cover the stop's location", async () => {
    control.allowedAtLocation = false;
    const { result } = renderHook(() => useAddElementAvailability());
    await waitFor(() => expect(asked).toHaveLength(1));
    await Promise.resolve();
    expect(result.current.canAddOnlyParking).toBe(false);
    expect(result.current.isAvailable).toBe(false);
  });

  test("hides the + when the area check fails", async () => {
    control.rejectAreaCheck = true;
    const { result } = renderHook(() => useAddElementAvailability());
    await waitFor(() => expect(asked).toHaveLength(1));
    await Promise.resolve();
    expect(result.current.isAvailable).toBe(false);
  });

  test("asks nothing when the user can edit the stop", () => {
    control.canEditStop = true;
    const { result } = renderHook(() => useAddElementAvailability());
    expect(asked).toEqual([]);
    expect(result.current.canAddOnlyParking).toBe(false);
    expect(result.current.isAvailable).toBe(true);
  });

  test("asks nothing for a parent stop", () => {
    control.stop = { ...openStop, isParent: true };
    const { result } = renderHook(() => useAddElementAvailability());
    expect(asked).toEqual([]);
    expect(result.current.isAvailable).toBe(false);
  });
});
