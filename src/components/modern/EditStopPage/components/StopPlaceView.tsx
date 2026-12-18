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

import { Box } from "@mui/material";
import React, { useState } from "react";
import { StopPlaceActions } from "../../../../actions";
import { useAppDispatch } from "../../../../store/hooks";
import AccessibilityStopTab from "../../../EditStopPage/AccessibilityAssessment/AccessibilityStopTab";
import AssistanceStopTab from "../../../EditStopPage/Assistance/AssistanceStopTab";
import { ModernFacilitiesTab } from "../facilities/ModernFacilitiesTab";
import PARKING_TYPE from "../../../../models/parkingType";
import { StopPlaceViewProps } from "../types";
import { KeyValuesTab } from "./KeyValuesTab";
import { ParkingSection } from "./ParkingSection";
import { QuaysSection } from "./QuaysSection";
import { StopPlaceGeneralSection } from "./StopPlaceGeneralSection";
import { TimetableDialog } from "./TimetableDialog";

/**
 * The stop place drawer's tab content (info / accessibility / facilities /
 * assistance / key values). The header, tab strip and action bar belong to
 * the editor shell that EditStopPage renders around it.
 *
 * Owns `timetableOpen`; all parent-facing navigation happens via Redux
 * dispatch or callbacks passed in as props.
 */
export const StopPlaceView: React.FC<StopPlaceViewProps> = ({
  stopPlace,
  stopName,
  activeTab,
  openLists,
  onOpenListsChange,
  returnTarget,
  onReturnTargetScrolled,
  canEdit,
  onDeleteQuay,
  onDeleteParking,
  onNameChange,
  onDescriptionChange,
  onSubmodeChange,
  onWeightingChange,
  onOpenTagsDialog,
  onOpenAltNamesDialog,
  onOpenVersionsDialog,
}) => {
  const dispatch = useAppDispatch();
  const [timetableOpen, setTimetableOpen] = useState(false);

  return (
    <>
      <Box>
        {activeTab === 0 && (
          <>
            <StopPlaceGeneralSection
              stopPlace={stopPlace}
              canEdit={canEdit}
              onNameChange={onNameChange}
              onDescriptionChange={onDescriptionChange}
              onModalityChange={onSubmodeChange}
              onWeightingChange={onWeightingChange}
              version={stopPlace.version}
              onOpenVersions={onOpenVersionsDialog}
              onOpenTimetable={
                stopPlace.id ? () => setTimetableOpen(true) : undefined
              }
              onOpenTags={onOpenTagsDialog}
              onOpenAltNames={onOpenAltNamesDialog}
            />
            <QuaysSection
              quays={stopPlace.quays || []}
              canEdit={canEdit}
              expanded={openLists.quays}
              onExpandedChange={(quays) => onOpenListsChange({ quays })}
              scrollToIndex={
                returnTarget?.type === "quay" ? returnTarget.index : null
              }
              onScrolled={onReturnTargetScrolled}
              onDeleteQuay={onDeleteQuay}
              onNavigateToQuay={(index) =>
                dispatch(StopPlaceActions.setElementFocus(index, "quay"))
              }
            />
            <ParkingSection
              parking={stopPlace.parking || []}
              canEdit={canEdit}
              expanded={openLists.parking}
              onExpandedChange={(parking) => onOpenListsChange({ parking })}
              scrollToIndex={
                returnTarget?.type === "parking" ? returnTarget.index : null
              }
              onScrolled={onReturnTargetScrolled}
              onDeleteParking={onDeleteParking}
              onNavigateToParking={(index) => {
                // The focus type is an internal enum with two values. It
                // reuses two parking type constants, but it is not the NeTEx
                // parking type.
                const focusType = stopPlace.parking?.[index]?.isForPedalCycle
                  ? PARKING_TYPE.BIKE_PARKING
                  : PARKING_TYPE.PARK_AND_RIDE;
                dispatch(StopPlaceActions.setElementFocus(index, focusType));
              }}
            />
          </>
        )}
        {activeTab === 1 && <AccessibilityStopTab disabled={!canEdit} />}
        {activeTab === 2 && (
          <ModernFacilitiesTab
            entity={stopPlace as any}
            entityType="stopPlace"
            id={stopPlace.id}
            disabled={!canEdit}
          />
        )}
        {activeTab === 3 && (
          <AssistanceStopTab disabled={!canEdit} stopPlace={stopPlace as any} />
        )}
        {activeTab === 4 && (
          <KeyValuesTab
            keyValues={stopPlace.keyValues || []}
            disabled={!canEdit}
            origin={{ type: "stopPlace", index: 0 }}
          />
        )}
      </Box>

      {/* Timetable dialog — owned locally since it's only relevant in stop view */}
      {stopPlace.id && (
        <TimetableDialog
          open={timetableOpen}
          onClose={() => setTimetableOpen(false)}
          stopPlaceId={stopPlace.id}
          stopPlaceName={stopName}
        />
      )}
    </>
  );
};
