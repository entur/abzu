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

import { Box, Button, CircularProgress } from "@mui/material";
import { ReactNode } from "react";
import { useIntl } from "react-intl";

const SPINNER_SIZE = 16;

interface DialogActionsRowProps {
  /** Shows Cancel when given. */
  onCancel?: () => void;
  /** Defaults to "Cancel". */
  cancelLabel?: string;
  /** Shows the confirm button when given. */
  onConfirm?: () => void;
  confirmLabel?: string;
  confirmDisabled?: boolean;
  confirmIcon?: ReactNode;
  /** An irreversible action: the confirm is red (D1). */
  destructive?: boolean;
  /** The action is running: both buttons are disabled, the confirm spins. */
  busy?: boolean;
}

/**
 * The one actions row for modern dialogs (C1): right-aligned, Cancel
 * outlined, then the contained confirm labelled with what it does.
 */
export const DialogActionsRow = ({
  onCancel,
  cancelLabel,
  onConfirm,
  confirmLabel,
  confirmDisabled = false,
  confirmIcon,
  destructive = false,
  busy = false,
}: DialogActionsRowProps) => {
  const { formatMessage } = useIntl();
  return (
    <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end", mt: 2 }}>
      {onCancel && (
        <Button variant="outlined" onClick={onCancel} disabled={busy}>
          {cancelLabel ?? formatMessage({ id: "cancel" })}
        </Button>
      )}
      {onConfirm && (
        <Button
          variant="contained"
          color={destructive ? "error" : "primary"}
          onClick={onConfirm}
          disabled={confirmDisabled || busy}
          startIcon={
            busy ? <CircularProgress size={SPINNER_SIZE} /> : confirmIcon
          }
        >
          {confirmLabel}
        </Button>
      )}
    </Box>
  );
};
