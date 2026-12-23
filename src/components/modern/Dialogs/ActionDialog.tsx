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

import { Dialog, DialogContent } from "@mui/material";
import { ReactNode, useEffect } from "react";
import { DialogActionsRow } from "./DialogActionsRow";
import { DialogErrorAlert } from "./DialogErrorAlert";
import { DialogHeader } from "./DialogHeader";
import { useDialogMutation } from "./hooks/useDialogMutation";

const DEFAULT_FAILURE_MESSAGE_ID = "action_failed";

export interface ActionDialogProps {
  open: boolean;
  title: ReactNode;
  onClose: () => void;
  children?: ReactNode;
  confirmLabel: string;
  /** A rejection keeps the dialog open and shows why; closing on success
      is up to the caller. */
  onConfirm: () => void | Promise<unknown>;
  /** Hides Cancel when null. Defaults to "Cancel". */
  cancelLabel?: string | null;
  destructive?: boolean;
  confirmIcon?: ReactNode;
  confirmDisabled?: boolean;
  failureMessageId?: string;
  /** Turns a rejection into a message id, e.g. a save's error code. */
  describeError?: (error: unknown) => string | null;
  maxWidth?: "xs" | "sm" | "md";
}

/**
 * The one dialog for an action (C1, W1): header with ×, content, the
 * failure inline, then Cancel and a confirm labelled with the action.
 * While the action runs nothing closes the dialog: not Escape, the
 * backdrop, × or Cancel.
 */
export const ActionDialog = ({
  open,
  title,
  onClose,
  children,
  confirmLabel,
  onConfirm,
  cancelLabel,
  destructive = false,
  confirmIcon,
  confirmDisabled = false,
  failureMessageId = DEFAULT_FAILURE_MESSAGE_ID,
  describeError,
  maxWidth = "sm",
}: ActionDialogProps) => {
  const { isRunning, errorMessageId, errorDetail, run, resetError } =
    useDialogMutation(failureMessageId, describeError);

  useEffect(() => {
    if (open) resetError();
  }, [open, resetError]);

  const handleClose = () => {
    if (isRunning) return;
    onClose();
  };

  const handleConfirm = () => {
    void run(async () => onConfirm());
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth={maxWidth} fullWidth>
      <DialogHeader title={title} onClose={handleClose} busy={isRunning} />
      <DialogContent>
        {children}
        <DialogErrorAlert messageId={errorMessageId} detail={errorDetail} />
        <DialogActionsRow
          onCancel={cancelLabel === null ? undefined : handleClose}
          cancelLabel={cancelLabel ?? undefined}
          onConfirm={handleConfirm}
          confirmLabel={confirmLabel}
          confirmDisabled={confirmDisabled}
          confirmIcon={confirmIcon}
          destructive={destructive}
          busy={isRunning}
        />
      </DialogContent>
    </Dialog>
  );
};
