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

import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";

const STOP_PLACE_PATH = "/stop_place/NSR:StopPlace:1";
const GROUP_PATH = "/group/NSR:GroupOfStopPlaces:1";
const MAP_PATH = "/";
const DISCARD_STOP = "discard stop";
const DISCARD_GROUP = "discard group";

interface TestState {
  router?: { location: { pathname: string } };
  stopPlace: { stopHasBeenModified: boolean };
  stopPlacesGroup?: { isModified: boolean };
}

const dispatched: string[] = [];
let state: TestState;

vi.mock("../actions", () => ({
  StopPlaceActions: { discardChangesForEditingStop: () => DISCARD_STOP },
  StopPlacesGroupActions: { discardChanges: () => DISCARD_GROUP },
}));

vi.mock("../store/hooks", () => ({
  useAppDispatch: () => (action: string) => dispatched.push(action),
  useAppSelector: (selector: (rootState: TestState) => unknown) =>
    selector(state),
}));

const { useLegacyLeaveConfirm } =
  await import("../components/UiModeSwitch/hooks/useLegacyLeaveConfirm");

const atPath = (
  pathname: string,
  modified: Partial<Record<"stop" | "group", boolean>>,
) => {
  state = {
    router: { location: { pathname } },
    stopPlace: { stopHasBeenModified: !!modified.stop },
    stopPlacesGroup: { isModified: !!modified.group },
  };
};

describe("useLegacyLeaveConfirm (F-123)", () => {
  beforeEach(() => {
    dispatched.length = 0;
    atPath(MAP_PATH, {});
  });

  test("leaves at once when nothing is edited", () => {
    const leave = vi.fn();
    const { result } = renderHook(() => useLegacyLeaveConfirm());
    act(() => result.current.confirmLeave(leave));
    expect(leave).toHaveBeenCalledTimes(1);
    expect(result.current.isConfirmOpen).toBe(false);
  });

  test("leaves at once when the edited stop isn't the open page", () => {
    atPath(MAP_PATH, { stop: true });
    const leave = vi.fn();
    const { result } = renderHook(() => useLegacyLeaveConfirm());
    act(() => result.current.confirmLeave(leave));
    expect(leave).toHaveBeenCalledTimes(1);
  });

  test("leaves at once without a router location", () => {
    state = { stopPlace: { stopHasBeenModified: true } };
    const leave = vi.fn();
    const { result } = renderHook(() => useLegacyLeaveConfirm());
    act(() => result.current.confirmLeave(leave));
    expect(leave).toHaveBeenCalledTimes(1);
  });

  test("an edited stop asks first; confirming discards, then leaves", () => {
    atPath(STOP_PLACE_PATH, { stop: true });
    const leave = vi.fn();
    const { result } = renderHook(() => useLegacyLeaveConfirm());
    act(() => result.current.confirmLeave(leave));
    expect(leave).not.toHaveBeenCalled();
    expect(result.current.isConfirmOpen).toBe(true);

    act(() => result.current.onConfirm());
    expect(dispatched).toEqual([DISCARD_STOP]);
    expect(leave).toHaveBeenCalledTimes(1);
    expect(result.current.isConfirmOpen).toBe(false);
  });

  test("an edited group discards the group's changes", () => {
    atPath(GROUP_PATH, { group: true });
    const leave = vi.fn();
    const { result } = renderHook(() => useLegacyLeaveConfirm());
    act(() => result.current.confirmLeave(leave));
    act(() => result.current.onConfirm());
    expect(dispatched).toEqual([DISCARD_GROUP]);
    expect(leave).toHaveBeenCalledTimes(1);
  });

  test("cancel closes the question and stays", () => {
    atPath(STOP_PLACE_PATH, { stop: true });
    const leave = vi.fn();
    const { result } = renderHook(() => useLegacyLeaveConfirm());
    act(() => result.current.confirmLeave(leave));
    act(() => result.current.onCancel());
    expect(result.current.isConfirmOpen).toBe(false);
    expect(leave).not.toHaveBeenCalled();
    expect(dispatched).toEqual([]);
  });
});
