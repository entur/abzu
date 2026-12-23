/*
 *  Licensed under the EUPL, Version 1.2 or – as soon they will be approved by
 * the European Commission - subsequent versions of the EUPL (the "Licence");
 * You may not use this work except in compliance with the Licence.
 * You may obtain a copy of the Licence at:
 *
 *   https://joinup.ec.europa.eu/software/page/eupl
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the Licence is distributed on an "AS IS" basis,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the Licence for the specific language governing permissions and
 * limitations under the Licence. */

import DriveFileMoveIcon from "@mui/icons-material/DriveFileMove";
import { Alert, Box, Typography } from "@mui/material";
import { useIntl } from "react-intl";
import { ActionDialog } from "./ActionDialog";
import { useMoveQuayToCurrent } from "./hooks/useMoveQuayToCurrent";

/**
 * Dialog for moving a quay from a neighbouring stop into the currently-edited stop.
 * Triggered from a neighbour quay's popup ("Flytt til gjeldende", NeighbourQuayMarkers) → UserActions.moveQuay.
 */
export const MoveQuayDialog = () => {
  const { formatMessage } = useIntl();
  const { open, movingQuay, currentStopId, emptiedStopName, confirm, close } =
    useMoveQuayToCurrent();

  if (!movingQuay) return null;

  return (
    <ActionDialog
      open={open}
      title={formatMessage({ id: "move_quay_title" })}
      onClose={close}
      confirmLabel={formatMessage({ id: "move_quay" })}
      confirmIcon={<DriveFileMoveIcon />}
      onConfirm={confirm}
      failureMessageId="move_quay_failed"
      destructive
    >
      <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>
        {movingQuay.id} → {currentStopId}
      </Typography>

      <Box sx={{ display: "flex", gap: 2, mb: 1.5 }}>
        {movingQuay.publicCode && (
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            {formatMessage({ id: "publicCode" })}: {movingQuay.publicCode}
          </Typography>
        )}
        {movingQuay.privateCode && (
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            {formatMessage({ id: "privateCode" })}: {movingQuay.privateCode}
          </Typography>
        )}
      </Box>

      <Typography variant="body2">
        {formatMessage({ id: "move_quay_permanent_info" })}
      </Typography>

      {emptiedStopName && (
        <Alert severity="warning" sx={{ mt: 1.5 }}>
          {formatMessage(
            { id: "move_quay_last_quay_warning" },
            { name: emptiedStopName },
          )}
        </Alert>
      )}
    </ActionDialog>
  );
};
