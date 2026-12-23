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

import { TextField } from "@mui/material";
import React, { useEffect, useState } from "react";
import { useIntl } from "react-intl";
import { MutationErrorCodes } from "../../../models/ErrorCodes";
import { isSaveFailure } from "../../../models/SaveFailure";
import { TEXT_FIELD_MAX_LENGTH } from "../Shared/fieldLimits";
import { ActionDialog } from "./ActionDialog";

const COMMENT_ROWS = 3;

const isKnownErrorCode = (error: unknown): error is string =>
  typeof error === "string" &&
  Object.values(MutationErrorCodes).includes(error);

/** A save step rejects with a SaveFailure or a MutationErrorCodes value;
    show the text of its code. */
const describeSaveError = (error: unknown): string | null => {
  const code = isSaveFailure(error) ? error.code : error;
  return isKnownErrorCode(code) ? `humanReadableErrorCodes.${code}` : null;
};

export interface SaveDialogProps {
  open: boolean;
  handleClose: () => void;
  /** May reject, with a SaveFailure, a MutationErrorCodes value or anything
      else; the dialog then stays open, shows why and lets the user retry. */
  handleConfirm: (userInput: { comment: string }) => void | Promise<void>;
  /** Defaults to the stop place wording. */
  titleId?: string;
  failureMessageId?: string;
}

/**
 * The one save dialog (C1): a version comment, then Save. Used for stop
 * places, multimodal stop places and groups; Tiamat takes a version comment
 * on all three.
 */
export const SaveDialog: React.FC<SaveDialogProps> = ({
  open,
  handleClose,
  handleConfirm,
  titleId = "save_dialog_title",
  failureMessageId = `humanReadableErrorCodes.${MutationErrorCodes.ERROR_STOP_PLACE}`,
}) => {
  const { formatMessage } = useIntl();
  const [comment, setComment] = useState("");

  // Every opening starts with an empty comment.
  useEffect(() => {
    if (open) setComment("");
  }, [open]);

  return (
    <ActionDialog
      open={open}
      title={formatMessage({ id: titleId })}
      onClose={handleClose}
      confirmLabel={formatMessage({ id: "save" })}
      onConfirm={() => handleConfirm({ comment })}
      failureMessageId={failureMessageId}
      describeError={describeSaveError}
    >
      <TextField
        label={formatMessage({ id: "comment" })}
        fullWidth
        multiline
        rows={COMMENT_ROWS}
        autoFocus
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        helperText={`${comment.length}/${TEXT_FIELD_MAX_LENGTH}`}
        slotProps={{
          htmlInput: { maxLength: TEXT_FIELD_MAX_LENGTH },
          formHelperText: { sx: { textAlign: "right" } },
        }}
        sx={{ mt: 1 }}
      />
    </ActionDialog>
  );
};
