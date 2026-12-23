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

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CloseIcon from "@mui/icons-material/Close";
import {
  Box,
  IconButton,
  SxProps,
  Theme,
  Tooltip,
  Typography,
} from "@mui/material";
import React from "react";
import { useIntl } from "react-intl";

interface PanelHeaderProps {
  title: React.ReactNode;
  /** Lets a dialog-like container point `aria-labelledby` at the title. */
  titleId?: string;
  icon?: React.ReactNode;
  /** A line under the title: an id, progress, a type. */
  caption?: React.ReactNode;
  /** Shows a back arrow first, e.g. from a quay back to its stop. */
  onBack?: () => void;
  /** Buttons between the title and the ×, e.g. centre map or minimise. */
  actions?: React.ReactNode;
  /** Shows the × last. */
  onClose?: () => void;
  /** The ×'s name, when "Close" isn't specific enough. */
  closeLabel?: string;
  sx?: SxProps<Theme>;
}

/**
 * The one title row for a panel, card or popup (C7): back, icon, a
 * subtitle1 600 title with an optional caption, actions, then ×. Every
 * icon button has a tooltip and a name.
 */
export const PanelHeader = ({
  title,
  titleId,
  icon,
  caption,
  onBack,
  actions,
  onClose,
  closeLabel,
  sx,
}: PanelHeaderProps) => {
  const { formatMessage } = useIntl();
  const backLabel = formatMessage({ id: "back" });
  const closeName = closeLabel ?? formatMessage({ id: "close" });

  return (
    <Box
      sx={[
        { display: "flex", alignItems: "center", gap: 1 },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {onBack && (
        <Tooltip title={backLabel}>
          <IconButton size="small" aria-label={backLabel} onClick={onBack}>
            <ArrowBackIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      {icon}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          id={titleId}
          variant="subtitle1"
          noWrap
          sx={{ fontWeight: 600, lineHeight: 1.4 }}
        >
          {title}
        </Typography>
        {caption}
      </Box>
      {actions}
      {onClose && (
        <Tooltip title={closeName}>
          <IconButton size="small" aria-label={closeName} onClick={onClose}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
};
