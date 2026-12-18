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

import { useIntl } from "react-intl";
import { EntityActionBar } from "../../Shared/EditorShell";
import { GroupOfStopPlacesActionsProps } from "../types";

/**
 * The group's rules for the shared editor action bar. Deleting a group can
 * not be undone, so it reads as an error, as deleting a stop place does.
 */
export const GroupOfStopPlacesActions: React.FC<
  GroupOfStopPlacesActionsProps
> = ({
  hasId,
  isModified,
  canEdit,
  canDelete,
  hasName,
  hasMembers,
  hasPurpose,
  onRemove,
  onUndo,
  onSave,
  withDivider = false,
}) => {
  const { formatMessage } = useIntl();
  const isSaveDisabled =
    !isModified || !hasName || !hasMembers || !hasPurpose || !canEdit;

  return (
    <EntityActionBar
      removeAction={
        hasId && canDelete
          ? { labelId: "delete_group", isIrreversible: true, onClick: onRemove }
          : undefined
      }
      canEdit={canEdit}
      isModified={isModified}
      isDiscardDisabled={!isModified}
      onDiscard={onUndo}
      isSaveDisabled={isSaveDisabled}
      saveLabelId="save_group"
      onSave={onSave}
      caption={
        hasMembers ? undefined : formatMessage({ id: "group_requires_members" })
      }
      withDivider={withDivider}
    />
  );
};
