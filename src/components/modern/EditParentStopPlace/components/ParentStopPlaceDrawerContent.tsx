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
  ParentStopPlaceActions,
  ParentStopPlaceChildren,
  ParentStopPlaceDetails,
  ParentStopPlaceHeader,
} from ".";
import { EditorDrawerShell } from "../../Shared/EditorShell";
import { isNameMissing } from "../../Shared/StopNameAndType";

interface ParentStopPlaceDrawerContentProps {
  stopPlace: any;
  originalStopPlace: any;
  isOpen: boolean;
  isModified: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onGoBack: () => void;
  onCollapse: () => void;
  onNameChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onUrlChange: (value: string) => void;
  onOpenAltNames: () => void;
  onOpenTags: () => void;
  onOpenCoordinates: () => void;
  onOpenVersions: () => void;
  onOpenAddChild: () => void;
  onOpenRemoveChild: (childId: string) => void;
  onRemoveAdjacentSite: (stopPlaceId: string, adjacentRef: string) => void;
  onOpenAddAdjacentSite: () => void;
  onOpenTerminate: () => void;
  onOpenUndo: () => void;
  onOpenSave: () => void;
}

/**
 * The multimodal stop place's expanded panel: header, details and children
 * in the shared editor shell. One tab's worth of content, so no tab strip.
 */
export const ParentStopPlaceDrawerContent: React.FC<
  ParentStopPlaceDrawerContentProps
> = ({
  stopPlace,
  originalStopPlace,
  isOpen,
  isModified,
  canEdit,
  canDelete,
  onGoBack,
  onCollapse,
  onNameChange,
  onDescriptionChange,
  onUrlChange,
  onOpenAltNames,
  onOpenTags,
  onOpenCoordinates,
  onOpenVersions,
  onOpenAddChild,
  onOpenRemoveChild,
  onRemoveAdjacentSite,
  onOpenAddAdjacentSite,
  onOpenTerminate,
  onOpenUndo,
  onOpenSave,
}) => (
  <EditorDrawerShell
    isOpen={isOpen}
    header={
      originalStopPlace && (
        <ParentStopPlaceHeader
          stopPlace={stopPlace}
          originalStopPlace={originalStopPlace}
          onGoBack={onGoBack}
          onToggle={onCollapse}
          isExpanded={true}
        />
      )
    }
    actionBar={
      <ParentStopPlaceActions
        withDivider
        hasId={!!stopPlace.id}
        isModified={isModified}
        canEdit={canEdit}
        canDelete={canDelete}
        hasName={!isNameMissing(stopPlace.name)}
        hasExpired={!!stopPlace.hasExpired}
        hasChildren={stopPlace.children.length > 0}
        onTerminate={onOpenTerminate}
        onUndo={onOpenUndo}
        onSave={onOpenSave}
      />
    }
  >
    <ParentStopPlaceDetails
      name={stopPlace.name}
      description={stopPlace.description}
      url={stopPlace.url}
      location={stopPlace.location}
      hasExpired={stopPlace.hasExpired}
      version={stopPlace.version}
      tags={stopPlace.tags}
      importedId={stopPlace.importedId}
      alternativeNames={stopPlace.alternativeNames}
      belongsToGroup={stopPlace.belongsToGroup}
      groups={stopPlace.groups}
      canEdit={canEdit}
      onNameChange={onNameChange}
      onDescriptionChange={onDescriptionChange}
      onUrlChange={onUrlChange}
      onOpenAltNames={onOpenAltNames}
      onOpenTags={onOpenTags}
      onOpenCoordinates={onOpenCoordinates}
      onOpenVersions={onOpenVersions}
    />
    <ParentStopPlaceChildren
      children={stopPlace.children}
      canEdit={canEdit}
      onAddChildren={onOpenAddChild}
      onRemoveChild={onOpenRemoveChild}
      onRemoveAdjacentSite={onRemoveAdjacentSite}
      onAddAdjacentSite={onOpenAddAdjacentSite}
    />
  </EditorDrawerShell>
);
