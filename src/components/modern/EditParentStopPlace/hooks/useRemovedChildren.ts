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

import { restoreRemovedElement } from "../../../../actions/RestoreActions.modern";
import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
import { findRemovedElements, isSameId } from "../../Shared/ElementStatus";
import { ChildStopPlace } from "../types";
import { countRemainingSavedChildren } from "../utils/stagedChildChanges";

interface RemovedChildren {
  /** Saved children detached in the draft, as they were saved. */
  removedChildren: ChildStopPlace[];
  /** No saved child is left, so saving expires the multimodal stop place. */
  isLastSavedChildRemoved: boolean;
  restoreChild: (childId: string) => void;
}

/** Staged detaches of the open multimodal stop place, with Restore (W3). */
export const useRemovedChildren = (): RemovedChildren => {
  const dispatch = useAppDispatch();
  const currentChildren = useAppSelector(
    (state) =>
      (state.stopPlace as any).current?.children as
        ChildStopPlace[] | undefined,
  );
  const savedChildren = useAppSelector(
    (state) =>
      (state.stopPlace as any).originalCurrent?.children as
        ChildStopPlace[] | undefined,
  );

  const removedChildren = findRemovedElements(
    currentChildren,
    savedChildren,
    isSameId,
  ).map(({ element }) => element);
  const isLastSavedChildRemoved =
    removedChildren.length > 0 &&
    countRemainingSavedChildren(savedChildren, currentChildren) === 0;

  const restoreChild = (childId: string) => {
    dispatch(restoreRemovedElement({ kind: "child", id: childId }));
  };

  return { removedChildren, isLastSavedChildRemoved, restoreChild };
};
