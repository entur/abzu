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

import { useSelector } from "react-redux";
import { getStopPermissions } from "../../../../utils/permissionsUtils";
import { useIsViewingOlderVersion } from "../../Shared/StopStatus";
import {
  canAddParking,
  canDeleteParking,
  canEditParking,
} from "../../Shared/parkingPermissions";
import type { Parking } from "../types";
import { hasParkingChanges, needsStopPlaceSave } from "../utils/saveScope";

/**
 * Hook for managing stop place state from Redux
 * Provides stop place data, permissions, and loading state
 */
export const useStopPlaceState = () => {
  // For freshly placed stops the data lives in `newStop` until saved; fall back to it
  // so the wizard and drawer render immediately without needing USE_NEW_STOP_AS_CURRENT.
  const stopPlace = useSelector(
    (state: any) => state.stopPlace.current ?? state.stopPlace.newStop,
  );
  const originalStopPlace = useSelector(
    (state: any) => state.stopPlace.originalCurrent,
  );
  const isModified = useSelector(
    (state: any) => state.stopPlace.stopHasBeenModified,
  );
  const isLoading = useSelector((state: any) => state.stopPlace.loading);
  const activeMap = useSelector((state: any) => state.mapUtils.activeMap);
  const terminateStopDialogOpen = useSelector(
    (state: any) => state.mapUtils.deleteStopDialogOpen,
  );

  // An older version from the history is read-only: no Save, Discard or
  // Deactivate, so it can't be saved back over the live stop (F-42).
  const isViewingOlderVersion = useIsViewingOlderVersion();
  const permissions = getStopPermissions(stopPlace) as any;
  const canEdit = (permissions.canEdit ?? false) && !isViewingOlderVersion;
  const canDelete =
    (permissions.canDelete || permissions.canDeleteStop || false) &&
    !isViewingOlderVersion;

  const canAddNewParking = canAddParking(stopPlace, isViewingOlderVersion);
  // Only a parking changed: the stop place is neither saved nor commented.
  const hasParkingOnlyChanges =
    !!stopPlace &&
    hasParkingChanges(stopPlace, originalStopPlace) &&
    !needsStopPlaceSave(stopPlace, originalStopPlace);
  const canSaveParkingChanges = canAddNewParking && hasParkingOnlyChanges;
  const showSaveComment = !hasParkingOnlyChanges;

  return {
    stopPlace,
    originalStopPlace,
    isModified,
    isLoading,
    activeMap,
    canEdit,
    canDelete,
    canAddParking: canAddNewParking,
    canSaveParkingChanges,
    showSaveComment,
    canEditParking: (parking: Parking) =>
      canEditParking(parking, canEdit, canAddNewParking),
    canDeleteParking: (parking: Parking) =>
      canDeleteParking(parking, canEdit, canAddNewParking),
    terminateStopDialogOpen,
  };
};
