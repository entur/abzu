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

import { replaceTo } from "../../../../../actions/NavigationActions.modern";
import { useCallback } from "react";
import { getAttachedChildLinkUpdates } from "../../../../../actions/AttachedChildLinks.modern";
import {
  addToMultiModalStopPlace,
  createParentStopPlace,
  removeStopPlaceFromMultiModalStop,
  saveParentStopPlace,
  savePathLink,
} from "../../../../../actions/TiamatActions.modern";
import { MutationErrorCodes } from "../../../../../models/ErrorCodes";
import mapToMutationVariables from "../../../../../modelUtils/mapToQueryVariables";
import { shouldMutatePathLinks } from "../../../../../modelUtils/shouldMutate";
import { useAppDispatch, useAppSelector } from "../../../../../store/hooks";
import { useReloadStopPlace } from "../../../Shared/hooks/useReloadStopPlace";
import { useNotice } from "../../../Shared/Notice";
import {
  requireMutationData,
  requireMutationResult,
} from "../../../Shared/requireMutationResult";
import { findStagedChildChanges } from "../../utils/stagedChildChanges";

/** Rejects with a MutationErrorCodes value so SaveDialog can show it. */
const failWith = (errorCode: string) => () => {
  throw errorCode;
};

/* A refusal from Tiamat resolves empty; without this the save carried on
   and closed as if it had worked. */
const requireSaved = requireMutationResult(MutationErrorCodes.ERROR_STOP_PLACE);
const requirePathLinks = requireMutationData(
  "mutatePathlink",
  MutationErrorCodes.ERROR_PATH_LINKS,
);

interface ParentStopVariables {
  children?: { id?: string }[];
}

/**
 * The attach mutation has already added newly attached children. Sending
 * them again in the parent save sent their quays with `geometry: null`,
 * which only worked because Tiamat ignores the nulls (F-36). Their adjacent
 * links are the exception: see getAttachedChildLinkUpdates.
 */
const withoutAttachedChildren = <Variables extends ParentStopVariables>(
  variables: Variables,
  attachedChildIds: string[],
): Variables => ({
  ...variables,
  children: (variables.children ?? []).filter(
    (child) => !child.id || !attachedChildIds.includes(child.id),
  ),
});

export type ParentStopPlaceSaveHandler = (userInput: {
  comment: string;
}) => Promise<void>;

/**
 * Saves a multimodal stop place as one unit. Attaching and detaching children
 * are both staged until Save (F-37), then sent as add → remove → parent save,
 * so a swap never leaves the parent with zero children in between. Afterwards
 * the parent is reloaded from the server, so the editor shows what Tiamat
 * actually stored, including an expiry it may have applied (F-49).
 */
export const useParentStopPlaceSave = (
  stopPlace: any,
  onCloseSaveDialog: () => void,
): ParentStopPlaceSaveHandler => {
  const dispatch = useAppDispatch();
  const showNotice = useNotice();
  const pathLink = useAppSelector((state) => (state.stopPlace as any).pathLink);
  const originalPathLink = useAppSelector(
    (state) => (state.stopPlace as any).originalPathLink,
  );
  const originalStopPlace = useAppSelector(
    (state) => (state.stopPlace as any).originalCurrent,
  );

  const savePathLinkIfNeeded = useCallback(async () => {
    const pathLinkVariables = mapToMutationVariables.mapPathLinkToVariables(
      pathLink ?? [],
    );
    if (!shouldMutatePathLinks(pathLinkVariables, pathLink, originalPathLink)) {
      return;
    }
    await dispatch(savePathLink(pathLinkVariables))
      .catch(failWith(MutationErrorCodes.ERROR_PATH_LINKS))
      .then(requirePathLinks);
  }, [dispatch, pathLink, originalPathLink]);

  const reloadAfterSave = useReloadStopPlace();

  const createParent = useCallback(
    async (userInput: { comment: string }) => {
      const variables = mapToMutationVariables.mapParentStopToVariables(
        stopPlace,
        userInput,
      );
      const response = await dispatch(
        createParentStopPlace(variables as any),
      ).catch(failWith(MutationErrorCodes.ERROR_STOP_PLACE));
      const id = response?.data?.createMultiModalStopPlace?.id;
      if (!id) throw MutationErrorCodes.ERROR_STOP_PLACE;
      onCloseSaveDialog();
      showNotice({ messageId: "notice_saved", severity: "success" });
      // Replace /stop_place/new, so Back doesn't reopen an empty draft (W5).
      dispatch(replaceTo(`/stop_place/`, id));
    },
    [stopPlace, dispatch, onCloseSaveDialog, showNotice],
  );

  const updateParent = useCallback(
    async (userInput: { comment: string }) => {
      const parentId: string = stopPlace.id;
      const { childrenToAdd, childrenToRemove } = findStagedChildChanges(
        originalStopPlace?.children,
        stopPlace.children,
      );
      const variables = withoutAttachedChildren(
        mapToMutationVariables.mapParentStopToVariables(stopPlace, userInput),
        childrenToAdd,
      );

      if (childrenToAdd.length) {
        await dispatch(addToMultiModalStopPlace(parentId, childrenToAdd))
          .catch(failWith(MutationErrorCodes.ERROR_STOP_PLACE))
          .then(requireSaved);
      }
      if (childrenToRemove.length) {
        await dispatch(
          removeStopPlaceFromMultiModalStop(parentId, childrenToRemove),
        )
          .catch(failWith(MutationErrorCodes.ERROR_STOP_PLACE))
          .then(requireSaved);
      }
      const attachedChildLinks = await dispatch(
        getAttachedChildLinkUpdates(
          parentId,
          stopPlace.children,
          childrenToAdd,
        ),
      ).catch(failWith(MutationErrorCodes.ERROR_STOP_PLACE));
      await dispatch(
        saveParentStopPlace({
          ...variables,
          children: [...(variables.children ?? []), ...attachedChildLinks],
        }),
      )
        .catch(failWith(MutationErrorCodes.ERROR_STOP_PLACE))
        .then(requireSaved);
      await savePathLinkIfNeeded();

      onCloseSaveDialog();
      showNotice({ messageId: "notice_saved", severity: "success" });
      reloadAfterSave(parentId);
    },
    [
      stopPlace,
      originalStopPlace,
      dispatch,
      onCloseSaveDialog,
      savePathLinkIfNeeded,
      reloadAfterSave,
      showNotice,
    ],
  );

  return useCallback(
    async (userInput) => {
      if (!stopPlace) return;
      if (stopPlace.isNewStop) {
        await createParent(userInput);
        return;
      }
      await updateParent(userInput);
    },
    [stopPlace, createParent, updateParent],
  );
};
