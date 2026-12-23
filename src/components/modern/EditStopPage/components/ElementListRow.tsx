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

import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import RemoveCircleOutlineOutlinedIcon from "@mui/icons-material/RemoveCircleOutlineOutlined";
import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import React, { Ref } from "react";
import {
  ElementChangeStatus,
  ElementStatusDot,
  PendingRemovalRow,
  useElementStatusEnabled,
} from "../../Shared/ElementStatus";
import { EntityIdText } from "../../Shared/EntityIdText";

/** Matches the markers' scale transition and MarkerPopup's timeout, so a focus change feels like one motion. */
const FOCUS_TRANSITION_MS = 200;

interface ElementListRowProps {
  title: string;
  subtitle?: string;
  id?: string | null;
  status: ElementChangeStatus;
  canEdit: boolean;
  focused: boolean;
  /** The element type's colour, for the focus edge (quay, parking). */
  focusColor: string;
  removeLabel: string;
  /** Shown inline on the pending row, e.g. journeys that still use a quay. */
  consequence?: React.ReactNode;
  onRemove: () => void;
  onRestore: () => void;
  onNavigate: () => void;
  rowRef?: Ref<HTMLDivElement>;
}

/**
 * One row in a stop's element list (quays, parking): clicking opens the
 * element's panel. A removed element stays listed as a pending row with
 * Restore until Save (W3). Without edit rights there is no remove button.
 */
export const ElementListRow = ({
  title,
  subtitle,
  id,
  status,
  canEdit,
  focused,
  focusColor,
  removeLabel,
  consequence,
  onRemove,
  onRestore,
  onNavigate,
  rowRef,
}: ElementListRowProps) => {
  const isStatusEnabled = useElementStatusEnabled();

  const label = (
    <>
      <Box sx={{ display: "flex", alignItems: "center" }}>
        <ElementStatusDot status={status} enabled={isStatusEnabled} />
        <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
      </Box>
      {subtitle && (
        <Typography
          variant="caption"
          noWrap
          sx={{ color: "text.secondary", display: "block" }}
        >
          {subtitle}
        </Typography>
      )}
      {id && <EntityIdText id={id} />}
    </>
  );

  if (status === "deleted") {
    return (
      <PendingRemovalRow
        onRestore={canEdit ? onRestore : undefined}
        consequence={consequence}
      >
        {label}
      </PendingRemovalRow>
    );
  }

  return (
    <Box
      ref={rowRef}
      sx={{
        display: "flex",
        alignItems: "center",
        px: 2,
        py: 1,
        cursor: "pointer",
        borderBottom: "1px solid",
        borderColor: "divider",
        bgcolor: focused ? "action.selected" : "transparent",
        borderLeft: "3px solid",
        borderLeftColor: focused ? focusColor : "transparent",
        transition: `background-color ${FOCUS_TRANSITION_MS}ms, border-color ${FOCUS_TRANSITION_MS}ms`,
        "&:hover": { bgcolor: focused ? "action.selected" : "action.hover" },
      }}
      onClick={onNavigate}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>{label}</Box>

      {canEdit && (
        <Tooltip title={removeLabel}>
          <IconButton
            size="small"
            aria-label={removeLabel}
            onClick={(event) => {
              event.stopPropagation();
              onRemove();
            }}
            sx={{ mr: 0.5 }}
          >
            <RemoveCircleOutlineOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}

      <ChevronRightIcon fontSize="small" color="action" />
    </Box>
  );
};
