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

import RemoveCircleOutlineOutlinedIcon from "@mui/icons-material/RemoveCircleOutlineOutlined";
import { Box, IconButton, TextField, Tooltip, Typography } from "@mui/material";
import { useIntl } from "react-intl";
import { CopyIdButton } from "../../Shared";
import { Quay } from "../types";

const PUBLIC_CODE_MAX_LENGTH = 3;

export type BoardingPosition = NonNullable<Quay["boardingPositions"]>[number];

interface BoardingPositionIdProps {
  id?: string;
}

/** The id line under a boarding position, with a copy button. */
export const BoardingPositionId = ({ id }: BoardingPositionIdProps) => {
  if (!id) return null;
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 0.25, mt: 0.5 }}>
      <Typography variant="caption" sx={{ color: "text.secondary" }}>
        {id}
      </Typography>
      <CopyIdButton idToCopy={id} size="small" />
    </Box>
  );
};

interface BoardingPositionRowProps {
  boardingPosition: BoardingPosition;
  canEdit: boolean;
  onPublicCodeChange: (publicCode: string) => void;
  onRemove: () => void;
}

/** One boarding position: its public code, id and a neutral remove button. */
export const BoardingPositionRow = ({
  boardingPosition,
  canEdit,
  onPublicCodeChange,
  onRemove,
}: BoardingPositionRowProps) => {
  const { formatMessage } = useIntl();
  const removeLabel = formatMessage({ id: "delete_boarding_position" });

  return (
    <Box
      sx={{ px: 2, py: 1, borderBottom: "1px solid", borderColor: "divider" }}
    >
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
        <TextField
          label={formatMessage({ id: "publicCode" })}
          value={boardingPosition.publicCode || ""}
          onChange={(event) =>
            onPublicCodeChange(
              event.target.value.substring(0, PUBLIC_CODE_MAX_LENGTH),
            )
          }
          disabled={!canEdit}
          size="small"
          sx={{ flex: 1 }}
          slotProps={{ htmlInput: { maxLength: PUBLIC_CODE_MAX_LENGTH } }}
        />
        {canEdit && (
          <Tooltip title={removeLabel}>
            <IconButton
              size="small"
              aria-label={removeLabel}
              sx={{ mt: 0.5 }}
              onClick={onRemove}
            >
              <RemoveCircleOutlineOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Box>
      <BoardingPositionId id={boardingPosition.id} />
    </Box>
  );
};
