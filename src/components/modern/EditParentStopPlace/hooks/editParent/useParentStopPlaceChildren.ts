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

import { useCallback } from "react";
import { StopPlaceActions, UserActions } from "../../../../../actions";
import { getAddStopPlaceInfo } from "../../../../../actions/TiamatActions.modern";
import { useAppDispatch } from "../../../../../store/hooks";

/**
 * Hook for managing children and adjacent sites for parent stop place
 * Handles adding/removing children and adjacent connections
 */
export const useParentStopPlaceChildren = (
  removingChildId: string,
  onCloseRemoveChildDialog: () => void,
  onCloseAddChildDialog: () => void,
) => {
  const dispatch = useAppDispatch();

  /* Detaching is staged like attaching (F-37): it only changes local state,
     so Discard undoes it and a pending attach survives. Save sends both. */
  const handleRemoveChild = useCallback(() => {
    if (!removingChildId) return;
    dispatch(StopPlaceActions.removeChildFromParentStopPlace(removingChildId));
    onCloseRemoveChildDialog();
  }, [removingChildId, dispatch, onCloseRemoveChildDialog]);

  /* Fetches the chosen stops and adds them to local state with
     notSaved: true, so Save persists them via addToMultiModalStopPlace.
     Rejects when the lookup fails, so the dialog stays open and says so
     (WB10). */
  const handleAddChildren = useCallback(
    async (stopPlaceIds: string[]): Promise<void> => {
      if (stopPlaceIds.length === 0) return;

      const result = await dispatch(getAddStopPlaceInfo(stopPlaceIds));
      dispatch(StopPlaceActions.addChildrenToParenStopPlace(result));
      onCloseAddChildDialog();
    },
    [dispatch, onCloseAddChildDialog],
  );

  // Adjacent site handlers
  const handleOpenAddAdjacentDialog = useCallback(() => {
    dispatch(UserActions.showAddAdjacentStopDialog());
  }, [dispatch]);

  const handleCloseAddAdjacentDialog = useCallback(() => {
    dispatch(UserActions.hideAddAdjacentStopDialog());
  }, [dispatch]);

  const handleAddAdjacentSite = useCallback(
    (stopPlaceId1: string, stopPlaceId2: string) => {
      dispatch(
        StopPlaceActions.addAdjacentConnection(stopPlaceId1, stopPlaceId2),
      );
      dispatch(UserActions.hideAddAdjacentStopDialog());
    },
    [dispatch],
  );

  const handleRemoveAdjacentSite = useCallback(
    (stopPlaceId: string, adjacentRef: string) => {
      dispatch(
        StopPlaceActions.removeAdjacentConnection(stopPlaceId, adjacentRef),
      );
    },
    [dispatch],
  );

  return {
    handleRemoveChild,
    handleAddChildren,
    handleOpenAddAdjacentDialog,
    handleRemoveAdjacentSite,
  };
};
