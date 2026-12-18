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

import {
  GroupOfStopPlacesActions,
  GroupOfStopPlacesDetails,
  GroupOfStopPlacesHeader,
  GroupOfStopPlacesList,
} from ".";
import { EditorDrawerShell } from "../../Shared/EditorShell";
import { isNameMissing } from "../../Shared/StopNameAndType";

interface GroupOfStopPlacesDrawerContentProps {
  groupOfStopPlaces: any;
  originalGOS: any;
  centerPosition?: [number, number];
  isOpen: boolean;
  isModified: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onGoBack: () => void;
  onCollapse: () => void;
  onNameChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onAddMembers: (memberIds: string[]) => void;
  onRemoveMember: (memberId: string) => void;
  onOpenDelete: () => void;
  onOpenUndo: () => void;
  onOpenSave: () => void;
}

/**
 * The group's expanded panel: header, details and members in the shared
 * editor shell. One tab's worth of content, so no tab strip.
 */
export const GroupOfStopPlacesDrawerContent: React.FC<
  GroupOfStopPlacesDrawerContentProps
> = ({
  groupOfStopPlaces,
  originalGOS,
  centerPosition,
  isOpen,
  isModified,
  canEdit,
  canDelete,
  onGoBack,
  onCollapse,
  onNameChange,
  onDescriptionChange,
  onAddMembers,
  onRemoveMember,
  onOpenDelete,
  onOpenUndo,
  onOpenSave,
}) => (
  <EditorDrawerShell
    isOpen={isOpen}
    header={
      <GroupOfStopPlacesHeader
        groupOfStopPlaces={groupOfStopPlaces}
        originalGOS={originalGOS}
        centerPosition={centerPosition}
        onGoBack={onGoBack}
        onToggle={onCollapse}
        isExpanded={true}
      />
    }
    actionBar={
      <GroupOfStopPlacesActions
        withDivider
        hasId={!!groupOfStopPlaces.id}
        isModified={isModified}
        canEdit={canEdit}
        canDelete={canDelete}
        hasName={!isNameMissing(groupOfStopPlaces.name)}
        hasMembers={(groupOfStopPlaces.members?.length ?? 0) > 0}
        hasPurpose={!!groupOfStopPlaces.purposeOfGrouping}
        onRemove={onOpenDelete}
        onUndo={onOpenUndo}
        onSave={onOpenSave}
      />
    }
  >
    <GroupOfStopPlacesDetails
      name={groupOfStopPlaces.name}
      description={groupOfStopPlaces.description}
      canEdit={canEdit}
      onNameChange={onNameChange}
      onDescriptionChange={onDescriptionChange}
    />
    <GroupOfStopPlacesList
      stopPlaces={groupOfStopPlaces.members}
      canEdit={canEdit}
      onAddMembers={onAddMembers}
      onRemoveMember={onRemoveMember}
    />
  </EditorDrawerShell>
);
