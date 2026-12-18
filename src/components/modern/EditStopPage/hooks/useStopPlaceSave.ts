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

import { useCallback, useRef } from "react";
import { replace } from "redux-first-history";
import {
  DeferredMutation,
  DeferredStopSave,
  deleteStagedParking,
  deleteStagedQuay,
  saveParkingDeferred,
  savePathLinkDeferred,
  saveStopPlaceDeferred,
} from "../../../../actions/StopPlaceSaveSteps.modern";
import {
  getNeighbourStops,
  getStopPlaceVersions,
  getStopPlaceWithAll,
} from "../../../../actions/TiamatActions.modern";
import { MutationErrorCodes } from "../../../../models/ErrorCodes";
import { toModernParkingVariables } from "../../../../models/modernParkingSave";
import mapToMutationVariables from "../../../../modelUtils/mapToQueryVariables";
import {
  shouldMutateParking,
  shouldMutatePathLinks,
} from "../../../../modelUtils/shouldMutate";
import AppRoutes from "../../../../routes";
import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
import { useNotice } from "../../Shared/Notice";
import { isNameMissing } from "../../Shared/StopNameAndType";
import { findStagedDeletions } from "../utils/stagedDeletions";
import { withNumericMachineCounts } from "../utils/numericMachineCounts";

/** Rejects with a MutationErrorCodes value so SaveDialog can show it. */
const failWith = (errorCode: string) => () => {
  throw errorCode;
};

export type StopPlaceSaveHandler = (userInput: {
  comment: string;
}) => Promise<void>;

interface StopSaveAttempt {
  /** The draft that was saved; Redux gives every edit a new object. */
  draft: unknown;
  save: DeferredStopSave;
}

/**
 * Saves the whole stop place structure as one unit: staged quay/parking
 * deletions, the stop itself, then path links and parking. The save dialog
 * stays open until every step has succeeded; a failing step rejects with its
 * error code so the dialog can show it and let the user retry (F-19).
 *
 * The draft is kept until the last step has succeeded (WB1): each step's
 * result reaches the reducers only then. A retry skips the deletes that
 * already went through, and the stop itself when the draft is unchanged.
 * Known limit: after a delete went through, Discard still shows the deleted
 * quay or parking until the stop is reloaded.
 */
export const useStopPlaceSave = (
  stopPlace: any,
  activeMap: any,
  onCloseSaveDialog: () => void,
  onOpenRequiredFieldsMissing: () => void,
): StopPlaceSaveHandler => {
  const dispatch = useAppDispatch();
  const pathLink = useAppSelector((state) => (state.stopPlace as any).pathLink);
  const originalPathLink = useAppSelector(
    (state) => (state.stopPlace as any).originalPathLink,
  );
  const originalStopPlace = useAppSelector(
    (state) => (state.stopPlace as any).originalCurrent,
  );
  const showExpiredStops = useAppSelector(
    (state) => (state.stopPlace as any).showExpiredStops as boolean,
  );
  const showNotice = useNotice();
  const completedDeletionsRef = useRef(new Set<string>());
  const lastStopSaveRef = useRef<StopSaveAttempt | null>(null);

  const reloadAfterSave = useCallback(
    (id: string, wasNewStop: boolean) => {
      /* The save has succeeded; a failed reload keeps the data already shown
         and each thunk resets its own loading flag. */
      dispatch(getStopPlaceVersions(id)).catch(() => undefined);
      if (activeMap) {
        dispatch(
          getNeighbourStops(id, activeMap.getBounds(), showExpiredStops),
        ).catch(() => undefined);
      }
      if (wasNewStop) {
        /* Move off /stop_place/new so reload and shared links work (F-22);
           the route loader then fetches the saved stop. */
        dispatch(
          replace(`${import.meta.env.BASE_URL}${AppRoutes.STOP_PLACE}/${id}`),
        );
        return;
      }
      dispatch(getStopPlaceWithAll(id)).catch(() => undefined);
    },
    [dispatch, activeMap, showExpiredStops],
  );

  return useCallback(
    async (userInput) => {
      if (!stopPlace) return;

      if (isNameMissing(stopPlace.name) || !stopPlace.stopPlaceType) {
        onCloseSaveDialog();
        onOpenRequiredFieldsMissing();
        return;
      }

      const pathLinkVariables = mapToMutationVariables.mapPathLinkToVariables(
        pathLink ?? [],
      );
      const needsPathLinkSave = shouldMutatePathLinks(
        pathLinkVariables,
        pathLink,
        originalPathLink,
      );
      const needsParkingSave = shouldMutateParking(stopPlace.parking);

      // Quay and parking removals are staged in local state only, so commit them
      // first. Parking especially needs the explicit call: shouldMutateParking()
      // is false for an empty list, so removing the last parking would otherwise
      // save nothing.
      const completedDeletions = completedDeletionsRef.current;
      const pendingDeletions = [
        ...findStagedDeletions(originalStopPlace?.quays, stopPlace.quays).map(
          (quayId) => ({
            key: `quay:${quayId}`,
            run: deleteStagedQuay(stopPlace.id, quayId),
          }),
        ),
        ...findStagedDeletions(
          originalStopPlace?.parking,
          stopPlace.parking,
        ).map((parkingId) => ({
          key: `parking:${parkingId}`,
          run: deleteStagedParking(parkingId),
        })),
      ].filter(({ key }) => !completedDeletions.has(key));
      await Promise.all(
        pendingDeletions.map(async ({ key, run }) => {
          await dispatch(run);
          completedDeletions.add(key);
        }),
      ).catch(failWith(MutationErrorCodes.ERROR_STOP_PLACE));

      const lastStopSave = lastStopSaveRef.current;
      const stopSave =
        lastStopSave && lastStopSave.draft === stopPlace
          ? lastStopSave.save
          : await dispatch(
              saveStopPlaceDeferred(
                withNumericMachineCounts(stopPlace),
                userInput,
              ),
            ).catch(failWith(MutationErrorCodes.ERROR_STOP_PLACE));
      lastStopSaveRef.current = { draft: stopPlace, save: stopSave };

      const laterSaves: DeferredMutation[] = [];
      try {
        if (needsPathLinkSave) {
          laterSaves.push(
            await dispatch(savePathLinkDeferred(pathLinkVariables)).catch(
              failWith(MutationErrorCodes.ERROR_PATH_LINKS),
            ),
          );
        }
        if (needsParkingSave) {
          const parkingVariables = toModernParkingVariables(
            stopPlace.parking,
            stopPlace.id || stopSave.id,
          );
          laterSaves.push(
            await dispatch(saveParkingDeferred(parkingVariables)).catch(
              failWith(MutationErrorCodes.ERROR_PARKING),
            ),
          );
        }
      } catch (errorCode) {
        /* A new stop now exists on the server. Hand it over at once, so a
           retry saves that stop instead of creating a second one. */
        if (!stopPlace.id) {
          stopSave.commit();
          lastStopSaveRef.current = null;
        }
        throw errorCode;
      }

      // Every step succeeded: only now does the server copy replace the draft.
      stopSave.commit();
      laterSaves.forEach((laterSave) => laterSave.commit());
      completedDeletions.clear();
      lastStopSaveRef.current = null;
      const { id } = stopSave;
      onCloseSaveDialog();
      showNotice({ messageId: "notice_saved", severity: "success" });
      reloadAfterSave(id, !stopPlace.id);
    },
    [
      stopPlace,
      originalStopPlace,
      pathLink,
      originalPathLink,
      dispatch,
      onCloseSaveDialog,
      onOpenRequiredFieldsMissing,
      reloadAfterSave,
      showNotice,
    ],
  );
};
