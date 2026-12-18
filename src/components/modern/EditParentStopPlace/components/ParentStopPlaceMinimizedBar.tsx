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
import { ParentStopPlaceActions } from "./ParentStopPlaceActions";
import { ParentStopPlaceHeader } from "./ParentStopPlaceHeader";

interface ParentStopPlaceMinimizedBarProps {
  stopPlace: any;
  originalStopPlace: any;
  centerLocation?: [number, number];
  isOpen: boolean;
  isModified: boolean;
  canEdit: boolean;
  canDelete: boolean;
  isMobile: boolean;
  onExpand: () => void;
  onClose: () => void;
  onOpenTerminate: () => void;
  onOpenUndo: () => void;
  onOpenSave: () => void;
}

/**
 * The multimodal stop place's collapsed bar: the same header and action bar
 * as the expanded panel, so save, undo and terminate stay reachable. The
 * header's expand button reopens the panel.
 */
export const ParentStopPlaceMinimizedBar: React.FC<
  ParentStopPlaceMinimizedBarProps
> = ({
  stopPlace,
  originalStopPlace,
  centerLocation,
  isOpen,
  isModified,
  canEdit,
  canDelete,
  isMobile,
  onExpand,
  onClose,
  onOpenTerminate,
  onOpenUndo,
  onOpenSave,
}) => (
  <EditorMinimizedFrame isVisible={!isOpen && !!originalStopPlace}>
    <MinimizedBar
      icon={<span />}
      hasId={!!stopPlace?.id}
      actionBar={
        <ParentStopPlaceActions
          hasId={!!stopPlace?.id}
          isModified={isModified}
          canEdit={canEdit}
          canDelete={canDelete}
          hasName={!isNameMissing(stopPlace?.name)}
          hasExpired={!!stopPlace?.hasExpired}
          hasChildren={(stopPlace?.children?.length ?? 0) > 0}
          onTerminate={onOpenTerminate}
          onUndo={onOpenUndo}
          onSave={onOpenSave}
        />
      }
      onExpand={onExpand}
      onClose={onClose}
      centerLocation={centerLocation}
      isMobile={isMobile}
      customHeader={
        <ParentStopPlaceHeader
          stopPlace={stopPlace}
          originalStopPlace={originalStopPlace}
          onGoBack={onClose}
          onToggle={onExpand}
          isExpanded={false}
        />
      }
    />
  </EditorMinimizedFrame>
);
