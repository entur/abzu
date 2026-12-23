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

import CloseIcon from "@mui/icons-material/Close";
import { Box, DialogTitle, IconButton, Typography } from "@mui/material";
import { ReactNode } from "react";
import { useIntl } from "react-intl";

interface DialogHeaderProps {
  title: ReactNode;
  /** Shows the × when given. */
  onClose?: () => void;
  /** Disables the × while the dialog's action runs. */
  busy?: boolean;
  /** Shown before the title, e.g. the stop's modality icon. */
  icon?: ReactNode;
  subtitle?: ReactNode;
}

/**
 * The one title row for modern dialogs: title on the left, × on the right
 * (C1). Every dialog uses it, so they look and close the same way.
 */
export const DialogHeader = ({
  title,
  onClose,
  busy = false,
  icon,
  subtitle,
}: DialogHeaderProps) => {
  const { formatMessage } = useIntl();
  return (
    <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1, pr: 1 }}>
      {icon}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="h6" component="span" sx={{ display: "block" }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography
            variant="body2"
            component="span"
            sx={{ display: "block", color: "text.secondary" }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>
      {onClose && (
        <IconButton
          aria-label={formatMessage({ id: "close" })}
          onClick={onClose}
          disabled={busy}
          size="small"
        >
          <CloseIcon />
        </IconButton>
      )}
    </DialogTitle>
  );
};
