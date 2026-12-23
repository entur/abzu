/*
 *  Licensed under the EUPL, Version 1.2 or – as soon they will be approved by
 * the European Commission - subsequent versions of the EUPL (the "Licence");
 * You may not use this work except in compliance with the Licence.
 * You may obtain a copy of the Licence at:
 *
 *   https://joinup.ec.europa.eu/software/page/eupl
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the Licence is distributed on an "AS IS" basis,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the Licence for the specific language governing permissions and
 * limitations under the Licence. */

import { hasInvalidAvailabilityConditions } from "../../../../models/availabilityCondition";
import { hasInvalidOrganisationRef } from "../../../../models/parkingOrganisationRef";
import { EntityActionBar } from "../../Shared/EditorShell";
import {
  isNameMissing,
  isStopPlaceTypeValid,
  useHiddenStopTypes,
} from "../../Shared/StopNameAndType";
import { StopPlace } from "../types";
import {
  canOfferTerminate,
  hasSomethingToSave,
  saveLabelId,
} from "../utils/stopPlaceActionRules";

interface StopPlaceActionBarProps {
  stopPlace: StopPlace;
  canEdit: boolean;
  canDelete: boolean;
  isModified: boolean;
  onOpenTerminateDialog: () => void;
  onOpenUndoDialog: () => void;
  onOpenSaveDialog: () => void;
  /** Draws the divider above the bar; it goes away with the bar. */
  withDivider?: boolean;
  /** False under the quay and parking panels: no Deactivate next to them. */
  showTerminate?: boolean;
}

/**
 * Terminate / undo / save for the stop place.
 *
 * Shared by the expanded panel and the collapsed bar: collapsing the panel must
 * not hide the fact that there are unsaved changes, nor the means to save them.
 * That was the core of the feedback about editing in a collapsed state.
 */
export const StopPlaceActionBar = ({
  stopPlace,
  canEdit,
  canDelete,
  isModified,
  onOpenTerminateDialog,
  onOpenUndoDialog,
  onOpenSaveDialog,
  withDivider = false,
  showTerminate = true,
}: StopPlaceActionBarProps) => {
  const hiddenStopTypes = useHiddenStopTypes();
  const { hasExpired } = stopPlace;
  /* Domain rule (F-15): a stop needs a name and a valid type to be saved.
     An expired stop can be saved unchanged, which reactivates it. */
  const canSave =
    hasSomethingToSave(isModified, hasExpired) &&
    !isNameMissing(stopPlace.name) &&
    !hasInvalidAvailabilityConditions(stopPlace.parking) &&
    !hasInvalidOrganisationRef(stopPlace.parking) &&
    isStopPlaceTypeValid(stopPlace.stopPlaceType, hiddenStopTypes);
  const showDelete =
    showTerminate && canOfferTerminate(stopPlace, canEdit, canDelete);

  return (
    <EntityActionBar
      removeAction={
        showDelete
          ? {
              labelId: hasExpired
                ? "delete_stop_place"
                : "terminate_stop_place",
              isIrreversible: Boolean(hasExpired),
              onClick: onOpenTerminateDialog,
            }
          : undefined
      }
      canEdit={canEdit}
      isModified={isModified}
      isDiscardDisabled={!isModified}
      onDiscard={onOpenUndoDialog}
      isSaveDisabled={!canSave}
      /* "Save stop place": the bar also sits under the quay and parking
         panels, where a bare "Save" read as "save this quay" (F-24). */
      saveLabelId={saveLabelId(isModified, hasExpired)}
      onSave={onOpenSaveDialog}
      withDivider={withDivider}
    />
  );
};
