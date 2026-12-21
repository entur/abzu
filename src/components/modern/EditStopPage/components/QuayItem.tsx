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
import React from "react";
import { useIntl } from "react-intl";
import { CopyIdButton } from "../../Shared";
import {
  ElementStatusDot,
  PendingRemovalRow,
  useElementStatusEnabled,
} from "../../Shared/ElementStatus";
import { QuayItemProps } from "../types";
import { getQuayTitle } from "../../Shared/quayLabels";
import { QuayUsageWarning } from "./QuayUsageWarning";

/** Matches QuayMarkers' marker-scale transition and MarkerPopup's timeout, so focus-change feels like one motion. */
const FOCUS_TRANSITION_MS = 200;

/**
 * Navigable quay row — clicking the row opens the QuayPanel. A removed quay
 * stays listed as a pending row with Restore, and warns there when journeys
 * still use it (W3).
 */
export const QuayItem: React.FC<QuayItemProps> = ({
  quay,
  index,
  canEdit,
  focused,
  onRemove,
  onRestore,
  onNavigate,
  rowRef,
  status = "unchanged",
}) => {
  const { formatMessage } = useIntl();
  const isStatusEnabled = useElementStatusEnabled();

  const displayCode = getQuayTitle(quay, index, formatMessage);

  const label = (
    <>
      <Box sx={{ display: "flex", alignItems: "center" }}>
        <ElementStatusDot status={status} enabled={isStatusEnabled} />
        <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
          {displayCode}
        </Typography>
      </Box>
      {quay.description && (
        <Typography
          variant="caption"
          noWrap
          sx={{ color: "text.secondary", display: "block" }}
        >
          {quay.description}
        </Typography>
      )}
      {quay.id && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.25 }}>
          <Typography variant="caption" noWrap sx={{ color: "text.secondary" }}>
            {quay.id}
          </Typography>
          <CopyIdButton idToCopy={quay.id} size="small" />
        </Box>
      )}
    </>
  );

  if (status === "deleted") {
    return (
      <PendingRemovalRow
        onRestore={canEdit ? onRestore : undefined}
        consequence={<QuayUsageWarning quayId={quay.id ?? null} />}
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
        borderLeftColor: focused ? "success.main" : "transparent",
        transition: `background-color ${FOCUS_TRANSITION_MS}ms, border-color ${FOCUS_TRANSITION_MS}ms`,
        "&:hover": { bgcolor: focused ? "action.selected" : "action.hover" },
      }}
      onClick={onNavigate}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>{label}</Box>

      {canEdit && (
        <Tooltip title={formatMessage({ id: "remove_quay" })}>
          <IconButton
            size="small"
            aria-label={formatMessage({ id: "remove_quay" })}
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
