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

import WarningIcon from "@mui/icons-material/Warning";
import {
  Alert,
  Box,
  Checkbox,
  FormControlLabel,
  Typography,
} from "@mui/material";
import React, { useState } from "react";
import { useIntl } from "react-intl";
import { ActionDialog } from "./ActionDialog";

export interface RemoveStopFromParentDialogProps {
  open: boolean;
  handleClose: () => void;
  handleConfirm: () => void;
  stopPlaceId?: string;
  isLastChild?: boolean;
  isLoading?: boolean;
}

export const RemoveStopFromParentDialog: React.FC<
  RemoveStopFromParentDialogProps
> = ({
  open,
  handleClose,
  handleConfirm,
  stopPlaceId,
  isLastChild,
  isLoading,
}) => {
  const { formatMessage } = useIntl();
  const [changesUnderstood, setChangesUnderstood] = useState(false);

  const handleCloseDialog = () => {
    setChangesUnderstood(false);
    handleClose();
  };

  const confirmDisabled = !!isLoading || (!!isLastChild && !changesUnderstood);

  return (
    <ActionDialog
      open={open}
      title={formatMessage({ id: "remove_stop_from_parent_title" })}
      onClose={handleCloseDialog}
      confirmLabel={formatMessage({ id: "confirm" })}
      onConfirm={handleConfirm}
      confirmDisabled={confirmDisabled}
      destructive
    >
      <Box sx={{ pt: 1 }}>
        <Typography variant="body2" sx={{ fontWeight: 600, mb: 2 }}>
          {stopPlaceId}
        </Typography>

        <Alert severity="warning" icon={<WarningIcon />} sx={{ mb: 2 }}>
          {formatMessage({ id: "remove_stop_from_parent_info" })}
        </Alert>

        {isLastChild && (
          <Box sx={{ mb: 2 }}>
            <Alert severity="error" icon={<WarningIcon />}>
              <Typography variant="body2" sx={{ mb: 1 }}>
                {formatMessage({ id: "last_child_warning_first" })}
              </Typography>
              <Typography variant="body2">
                {formatMessage({ id: "last_child_warning_second" })}
              </Typography>
            </Alert>
            <FormControlLabel
              control={
                <Checkbox
                  checked={changesUnderstood}
                  onChange={(e) => setChangesUnderstood(e.target.checked)}
                />
              }
              label={formatMessage({ id: "changes_understood" })}
              sx={{ mt: 1 }}
            />
          </Box>
        )}
      </Box>
    </ActionDialog>
  );
};
