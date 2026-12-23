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

import { saveLabelId } from "../../EditStopPage/utils/stopPlaceActionRules";
import { EntityActionBar } from "../../Shared/EditorShell";
import { ParentStopPlaceActionsProps } from "../types";

/**
 * The multimodal stop place's rules for the shared editor action bar.
 * Saving an expired stop with no other change only reactivates it, so the
 * button says so, as the stop place's does (F-41).
 */
export const ParentStopPlaceActions: React.FC<ParentStopPlaceActionsProps> = ({
  hasId,
  isModified,
  canEdit,
  canDelete,
  hasName,
  hasExpired,
  hasChildren,
  onTerminate,
  onUndo,
  onSave,
  withDivider = false,
}) => {
  const isSaveDisabled =
    !hasName ||
    (!hasId && !hasChildren) ||
    (!isModified && !hasExpired) ||
    !canEdit;
  const isUndoDisabled = !isModified && (!hasExpired || !canEdit);
  /* Edit rights are enough to deactivate; an expired stop can only be
     deleted, which needs delete rights (see canOfferTerminate). */
  const canRemove = hasId && canEdit && (!hasExpired || canDelete);

  return (
    <EntityActionBar
      removeAction={
        canRemove
          ? {
              labelId: hasExpired
                ? "delete_stop_place"
                : "terminate_stop_place",
              isIrreversible: hasExpired,
              onClick: onTerminate,
            }
          : undefined
      }
      canEdit={canEdit}
      isModified={isModified}
      isDiscardDisabled={isUndoDisabled}
      onDiscard={onUndo}
      isSaveDisabled={isSaveDisabled}
      saveLabelId={saveLabelId(isModified, hasExpired)}
      onSave={onSave}
      withDivider={withDivider}
    />
  );
};
