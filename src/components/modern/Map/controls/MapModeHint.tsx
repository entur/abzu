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

import { Close as CloseIcon } from "@mui/icons-material";
import { Box, IconButton, Paper, Tooltip, Typography } from "@mui/material";
import { createPortal } from "react-dom";
import { useIntl } from "react-intl";
import { useEscapeKey } from "../hooks/useEscapeKey";
import { useMapModeHintHost } from "./MapModeHintHost";

interface MapModeHintProps {
  /** What to do now, e.g. "Click the map to place the element". */
  messageKey: string;
  /** The mode's name above the message, e.g. "Add quay". */
  labelKey?: string;
  /** Ends the mode: × and Esc. */
  onCancel: () => void;
  /** The line saying what Esc does; "Press Esc to cancel" by default. */
  escapeHintKey?: string;
  /** The ×'s name; "Cancel (Esc)" by default. */
  closeLabelKey?: string;
}

/**
 * The one hint for a map mode (W4): a warning-coloured chip with the mode,
 * what to do, what Esc does, and a × that ends it. Esc ends the mode while
 * the hint is shown. Drawn into `MapModeHintHost` when there is one.
 */
export const MapModeHint = ({
  messageKey,
  labelKey,
  onCancel,
  escapeHintKey = "placement_escape_hint",
  closeLabelKey = "cancel_with_escape",
}: MapModeHintProps) => {
  const { formatMessage } = useIntl();
  const host = useMapModeHintHost();
  useEscapeKey(true, onCancel);

  const hint = (
    <Paper
      elevation={4}
      sx={{
        px: 2,
        py: 1,
        pointerEvents: "auto",
        bgcolor: "warning.main",
        color: "warning.contrastText",
        borderRadius: 2,
        display: "flex",
        alignItems: "center",
        gap: 1,
        whiteSpace: "nowrap",
      }}
    >
      <Box>
        {labelKey && (
          <Typography
            variant="caption"
            sx={{ fontWeight: 700, display: "block" }}
          >
            {formatMessage({ id: labelKey })}
          </Typography>
        )}
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {formatMessage({ id: messageKey })}
        </Typography>
        {/* Say what Esc does, for keyboard users (F-13c). */}
        <Typography variant="caption" sx={{ display: "block", opacity: 0.85 }}>
          {formatMessage({ id: escapeHintKey })}
        </Typography>
      </Box>
      <Tooltip title={formatMessage({ id: closeLabelKey })}>
        <IconButton
          size="small"
          onClick={onCancel}
          sx={{ color: "warning.contrastText", ml: 0.5 }}
          aria-label={formatMessage({ id: closeLabelKey })}
          aria-keyshortcuts="Escape"
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Paper>
  );

  return host ? createPortal(hint, host) : hint;
};
