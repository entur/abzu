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

import { Typography } from "@mui/material";
import { ConfirmDialogProps } from "../GroupOfStopPlaces";
import { ActionDialog } from "./ActionDialog";

/**
 * A question with one answer: the body, optional extra content, then Cancel
 * and the confirm. Built on ActionDialog, so a failing confirm shows inline
 * and the dialog can't be closed while it runs.
 */
export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  body,
  confirmText,
  cancelText,
  onConfirm,
  onClose,
  additionalContent,
  failureMessageId,
  destructive = false,
}) => (
  <ActionDialog
    open={open}
    title={title}
    onClose={onClose}
    confirmLabel={confirmText}
    onConfirm={onConfirm}
    cancelLabel={cancelText ?? null}
    destructive={destructive}
    failureMessageId={failureMessageId}
  >
    <Typography variant="body1" sx={{ mb: additionalContent ? 2 : 1 }}>
      {body}
    </Typography>
    {additionalContent}
  </ActionDialog>
);
