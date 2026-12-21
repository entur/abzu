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

import { Box, Collapse, Divider } from "@mui/material";
import React from "react";
import { useIntl } from "react-intl";
import { StopPlaceActions } from "../../../../actions";
import { restoreRemovedElement } from "../../../../actions/RestoreActions.modern";
import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
import {
  buildElementListEntries,
  DirtyBadge,
  useElementStatusEnabled,
} from "../../Shared/ElementStatus";
import { useScrollToReturnedRow } from "../hooks/useScrollToReturnedRow";
import { ParkingSectionProps } from "../types";
import { ParkingItem } from "./ParkingItem";
import { CollapsibleSectionHeader } from "../../Shared/CollapsibleSectionHeader";
import { ParkAndRideIcon } from "../../Shared/entityIcons";
import { EmptyListMessage } from "../../Shared/EmptyListMessage";

export const ParkingSection: React.FC<ParkingSectionProps> = ({
  parking,
  canEdit,
  expanded,
  onExpandedChange,
  scrollToIndex,
  onScrolled,
  onRemoveParking,
  onNavigateToParking,
}) => {
  const { formatMessage } = useIntl();
  const dispatch = useAppDispatch();
  const focusedElement = useAppSelector(
    (state) =>
      (state as any).mapUtils?.focusedElement as
        { type: string; index: number } | undefined,
  );
  const originalParking = useAppSelector(
    (state) => (state.stopPlace as any).originalCurrent?.parking,
  );
  const returnedRowRef = useScrollToReturnedRow(scrollToIndex, onScrolled);
  // Pending rows for staged removals come from the original snapshot, so the
  // list shows what will happen on save, with Restore, rather than dropping it.
  const entries = buildElementListEntries(parking, originalParking);
  const isStatusEnabled = useElementStatusEnabled();

  /* The section is collapsed by default, so without a badge here a changed quay
     is invisible in the panel — the row dot is hidden with the list. DirtyBadge
     exists for exactly this: a surface that hides its contents. */
  const hasPendingEntry = entries.some((entry) => entry.status !== "unchanged");

  return (
    <Box>
      <Divider />
      {/* Section header — click to toggle */}
      <CollapsibleSectionHeader
        icon={
          <DirtyBadge dirty={isStatusEnabled && hasPendingEntry}>
            <ParkAndRideIcon fontSize="small" color="action" />
          </DirtyBadge>
        }
        title={formatMessage({ id: "parking" })}
        count={parking.length}
        expanded={expanded}
        onToggle={() => {
          if (expanded) dispatch(StopPlaceActions.setElementFocus(-1, "quay"));
          onExpandedChange(!expanded);
        }}
      />

      {/* Collapsible parking list */}
      <Collapse in={expanded}>
        <Divider />
        {entries.length === 0 && <EmptyListMessage messageId="no_parking" />}
        {entries.map((entry, position) => (
          <ParkingItem
            key={entry.element.id || `parking-${position}`}
            parking={entry.element}
            index={entry.index ?? position}
            canEdit={canEdit}
            status={entry.status}
            rowRef={
              entry.index !== null && entry.index === scrollToIndex
                ? returnedRowRef
                : undefined
            }
            focused={
              entry.index !== null &&
              (focusedElement?.type === "parkAndRide" ||
                focusedElement?.type === "bikeParking") &&
              focusedElement?.index === entry.index
            }
            onRemove={() =>
              entry.index !== null && onRemoveParking(entry.index)
            }
            onRestore={() =>
              entry.element.id &&
              dispatch(
                restoreRemovedElement({
                  kind: "parking",
                  id: entry.element.id,
                }),
              )
            }
            onNavigate={() =>
              entry.index !== null && onNavigateToParking(entry.index)
            }
          />
        ))}
      </Collapse>
    </Box>
  );
};
