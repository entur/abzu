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

import EditIcon from "@mui/icons-material/Edit";
import RemoveCircleOutlineOutlinedIcon from "@mui/icons-material/RemoveCircleOutlineOutlined";
import { Box, IconButton } from "@mui/material";
import React from "react";
import { useIntl } from "react-intl";
import { AlternativeName } from "../types";
import { AltNameLabel } from "./AltNameLabel";

export interface AltNameListItemProps {
  altName: AlternativeName;
  index: number;
  disabled?: boolean;
  onEdit: (index: number) => void;
  onRemove: (index: number) => void;
}

/**
 * Individual alternative name list item with edit and remove actions.
 * Remove is staged until Save, so its icon is the neutral remove (W3).
 */
export const AltNameListItem: React.FC<AltNameListItemProps> = ({
  altName,
  index,
  disabled,
  onEdit,
  onRemove,
}) => {
  const { formatMessage } = useIntl();

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        py: 1,
        borderBottom: "1px solid",
        borderColor: "divider",
      }}
    >
      <AltNameLabel altName={altName} />
      {!disabled && (
        <Box sx={{ display: "flex", gap: 0.5 }}>
          <IconButton
            aria-label={formatMessage({ id: "edit" })}
            size="small"
            onClick={() => onEdit(index)}
            color="primary"
          >
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton
            aria-label={formatMessage({ id: "remove" })}
            size="small"
            onClick={() => onRemove(index)}
          >
            <RemoveCircleOutlineOutlinedIcon fontSize="small" />
          </IconButton>
        </Box>
      )}
    </Box>
  );
};
