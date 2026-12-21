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
import { QuaysSectionProps } from "../types";

import { QuayItem } from "./QuayItem";
import { CollapsibleSectionHeader } from "../../Shared/CollapsibleSectionHeader";
import { QuayIcon } from "../../Shared/entityIcons";
import { EmptyListMessage } from "../../Shared/EmptyListMessage";

export const QuaysSection: React.FC<QuaysSectionProps> = ({
  quays,
  canEdit,
  expanded,
  onExpandedChange,
  scrollToIndex,
  onScrolled,
  onRemoveQuay,
  onNavigateToQuay,
}) => {
  const { formatMessage } = useIntl();
  const dispatch = useAppDispatch();
  const focusedElement = useAppSelector(
    (state) =>
      (state as any).mapUtils?.focusedElement as
        { type: string; index: number } | undefined,
  );
  const originalQuays = useAppSelector(
    (state) =>
      (state.stopPlace as any).originalCurrent?.quays as
        typeof quays | undefined,
  );
  const returnedRowRef = useScrollToReturnedRow(scrollToIndex, onScrolled);
  // Pending rows for staged removals come from the original snapshot, so the
  // list shows what will happen on save, with Restore, rather than dropping it.
  const entries = buildElementListEntries(quays, originalQuays);
  const isStatusEnabled = useElementStatusEnabled();

  /* The section is collapsed by default, so without a badge here a changed quay
     is invisible in the panel — the row dot is hidden with the list. DirtyBadge
     exists for exactly this: a surface that hides its contents. */
  const hasPendingEntry = entries.some((entry) => entry.status !== "unchanged");

  const handleToggle = () => {
    if (expanded) dispatch(StopPlaceActions.setElementFocus(-1, "quay"));
    onExpandedChange(!expanded);
  };

  return (
    <Box>
      <Divider />
      {/* Section header — click to toggle */}
      <CollapsibleSectionHeader
        icon={
          <DirtyBadge dirty={isStatusEnabled && hasPendingEntry}>
            <QuayIcon fontSize="small" color="action" />
          </DirtyBadge>
        }
        title={formatMessage({ id: "quays" })}
        count={quays.length}
        expanded={expanded}
        onToggle={handleToggle}
      />

      {/* Collapsible quay list */}
      <Collapse in={expanded}>
        <Divider />
        {entries.length === 0 && <EmptyListMessage messageId="no_quays" />}
        {entries.map((entry, position) => (
          <QuayItem
            key={entry.element.id || `quay-${position}`}
            quay={entry.element}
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
              focusedElement?.type === "quay" &&
              focusedElement?.index === entry.index
            }
            onRemove={() => entry.index !== null && onRemoveQuay(entry.index)}
            onRestore={() =>
              entry.element.id &&
              dispatch(
                restoreRemovedElement({ kind: "quay", id: entry.element.id }),
              )
            }
            onNavigate={() =>
              entry.index !== null && onNavigateToQuay(entry.index)
            }
          />
        ))}
      </Collapse>
    </Box>
  );
};
