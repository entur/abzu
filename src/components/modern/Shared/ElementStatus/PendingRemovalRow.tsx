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

import UndoOutlinedIcon from "@mui/icons-material/UndoOutlined";
import { Box, Button, Chip } from "@mui/material";
import type { SxProps, Theme } from "@mui/material";
import React from "react";
import { useIntl } from "react-intl";
import { pendingRemovalLabelSx } from "./elementStatusStyles";

const CHIP_HEIGHT = 20;
const CHIP_FONT_SIZE = "0.7rem";

interface PendingRemovalRowProps {
  /** What was removed, as its row showed it; drawn struck through. */
  children: React.ReactNode;
  /** Brings the element back. Left out on read-only views. */
  onRestore?: () => void;
  /** What saving the removal will cause, shown under the row. */
  consequence?: React.ReactNode;
  sx?: SxProps<Theme>;
}

/**
 * A staged removal (W3, W-D1): the element stays listed until Save, struck
 * through, with a "removed on save" chip and Restore. No confirm dialog;
 * Restore is the way back.
 */
export const PendingRemovalRow = ({
  children,
  onRestore,
  consequence,
  sx,
}: PendingRemovalRowProps) => {
  const { formatMessage } = useIntl();

  return (
    <Box
      data-testid="pending-removal-row"
      sx={[
        {
          px: 2,
          py: 1,
          borderBottom: "1px solid",
          borderColor: "divider",
          bgcolor: "action.hover",
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          columnGap: 1,
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0, ...pendingRemovalLabelSx }}>
          {children}
        </Box>
        <Chip
          label={formatMessage({ id: "element_status_deleted" })}
          size="small"
          color="error"
          variant="outlined"
          sx={{ height: CHIP_HEIGHT, fontSize: CHIP_FONT_SIZE }}
        />
        {onRestore && (
          <Button
            size="small"
            startIcon={<UndoOutlinedIcon fontSize="small" />}
            onClick={(event) => {
              event.stopPropagation();
              onRestore();
            }}
          >
            {formatMessage({ id: "restore" })}
          </Button>
        )}
      </Box>
      {consequence && <Box sx={{ mt: 1 }}>{consequence}</Box>}
    </Box>
  );
};
