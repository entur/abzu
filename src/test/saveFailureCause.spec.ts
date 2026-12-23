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
import { describe, expect, test, vi } from "vitest";

const SAVE_PARENT_STEP = "saveParent";
const control = { cause: new Error("Tiamat refused") };

vi.mock("../actions", () => ({ UserActions: { navigateTo: vi.fn() } }));

vi.mock("../actions/TiamatActions.modern", () => ({
  addToMultiModalStopPlace: () => ({ step: "attach" }),
  createParentStopPlace: () => ({ step: "createParent" }),
  removeStopPlaceFromMultiModalStop: () => ({ step: "detach" }),
  saveParentStopPlace: () => ({ step: SAVE_PARENT_STEP }),
  savePathLink: () => ({ step: "savePathLink" }),
}));

vi.mock("../actions/AttachedChildLinks.modern", () => ({
  getAttachedChildLinkUpdates: () => ({ step: "links" }),
}));

vi.mock("../modelUtils/mapToQueryVariables", () => ({
  default: {
    mapPathLinkToVariables: () => [],
    mapParentStopToVariables: () => ({ children: [] }),
  },
}));

vi.mock("../modelUtils/shouldMutate", () => ({
  shouldMutatePathLinks: () => false,
}));

vi.mock("../components/modern/Shared/hooks/useReloadStopPlace", () => ({
  useReloadStopPlace: () => vi.fn(),
}));

vi.mock("../components/modern/Shared/Notice", () => ({
  useNotice: () => vi.fn(),
}));

const state = {
  stopPlace: {
    pathLink: [],
    originalPathLink: [],
    originalCurrent: { children: [] },
  },
};

vi.mock("../store/hooks", () => ({
  useAppDispatch:
    () =>
    (action: { step: string }): Promise<unknown> =>
      action.step === SAVE_PARENT_STEP
        ? Promise.reject(control.cause)
        : Promise.resolve([]),
  useAppSelector: (selector: (rootState: typeof state) => unknown) =>
    selector(state),
}));

const { useParentStopPlaceSave } =
  await import("../components/modern/EditParentStopPlace/hooks/editParent/useParentStopPlaceSave");

describe("useParentStopPlaceSave", () => {
  test("rejects with the code and the original error", async () => {
    const stopPlace = { id: "NSR:StopPlace:2", children: [] };
    const { result } = renderHook(() =>
      useParentStopPlaceSave(stopPlace, vi.fn()),
    );

    await expect(result.current({ comment: "" })).rejects.toEqual({
      code: "ERROR_STOP_PLACE",
      cause: control.cause,
    });
  });
});
