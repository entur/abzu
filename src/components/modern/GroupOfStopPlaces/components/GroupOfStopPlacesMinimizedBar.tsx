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

import { MinimizedBar } from "../../Shared";
import { EditorMinimizedFrame } from "../../Shared/EditorShell";
import { isNameMissing } from "../../Shared/StopNameAndType";
import { GroupOfStopPlacesActions } from "./GroupOfStopPlacesActions";
import { GroupOfStopPlacesHeader } from "./GroupOfStopPlacesHeader";

interface GroupOfStopPlacesMinimizedBarProps {
  groupOfStopPlaces: any;
  originalGOS: any;
  centerLocation?: [number, number];
  isOpen: boolean;
  isModified: boolean;
  canEdit: boolean;
  canDelete: boolean;
  isMobile: boolean;
  onExpand: () => void;
  onClose: () => void;
  onOpenDelete: () => void;
  onOpenUndo: () => void;
  onOpenSave: () => void;
}

/**
 * The group's collapsed bar: the same header and action bar as the expanded
 * panel. The header's expand button reopens the panel.
 */
export const GroupOfStopPlacesMinimizedBar: React.FC<
  GroupOfStopPlacesMinimizedBarProps
> = ({
  groupOfStopPlaces,
  originalGOS,
  centerLocation,
  isOpen,
  isModified,
  canEdit,
  canDelete,
  isMobile,
  onExpand,
  onClose,
  onOpenDelete,
  onOpenUndo,
  onOpenSave,
}) => (
  <EditorMinimizedFrame isVisible={!isOpen}>
    <MinimizedBar
      icon={<span />}
      hasId={!!groupOfStopPlaces?.id}
      actionBar={
        <GroupOfStopPlacesActions
          hasId={!!groupOfStopPlaces?.id}
          isModified={isModified}
          canEdit={canEdit}
          canDelete={canDelete}
          hasName={!isNameMissing(groupOfStopPlaces?.name)}
          hasMembers={(groupOfStopPlaces?.members?.length ?? 0) > 0}
          hasPurpose={!!groupOfStopPlaces?.purposeOfGrouping}
          onRemove={onOpenDelete}
          onUndo={onOpenUndo}
          onSave={onOpenSave}
        />
      }
      onExpand={onExpand}
      onClose={onClose}
      centerLocation={centerLocation}
      isMobile={isMobile}
      customHeader={
        <GroupOfStopPlacesHeader
          groupOfStopPlaces={groupOfStopPlaces}
          originalGOS={originalGOS}
          centerPosition={centerLocation}
          onGoBack={onClose}
          onToggle={onExpand}
          isExpanded={false}
        />
      }
    />
  </EditorMinimizedFrame>
);
