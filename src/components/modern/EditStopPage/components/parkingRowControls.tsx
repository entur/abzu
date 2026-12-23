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

import AddIcon from "@mui/icons-material/Add";
import RemoveCircleOutlineOutlinedIcon from "@mui/icons-material/RemoveCircleOutlineOutlined";
import { Button, IconButton, Tooltip } from "@mui/material";
import React from "react";

/**
 * Grid and box styles of one entry row in the parking panel: two fields and a
 * remove button, inside a bordered box.
 */
export const entryRowSx = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr) auto",
  alignItems: "center",
  columnGap: 1,
  p: 1,
  pt: 1.5,
  border: 1,
  borderColor: "divider",
  borderRadius: 1,
} as const;

/** The text of a count field. A missing count shows as an empty field. */
export const countValue = (
  value: number | string | null | undefined,
): string => (value === null || value === undefined ? "" : String(value));

/** A count below zero becomes "0". An empty field stays empty. */
export const clampNegativeCount = (value: string): string =>
  value !== "" && Number(value) < 0 ? "0" : value;

interface RemoveEntryButtonProps {
  label: string;
  disabled: boolean;
  onRemove: () => void;
}

/**
 * The remove button of an entry row (capacity, cycle storage, opening
 * hours), with the neutral remove icon. Without edit rights there is
 * nothing to remove, so the button is left out rather than disabled.
 */
export const RemoveEntryButton: React.FC<RemoveEntryButtonProps> = ({
  label,
  disabled,
  onRemove,
}) => {
  if (disabled) return null;
  return (
    <Tooltip title={label}>
      <IconButton aria-label={label} onClick={onRemove} size="small">
        <RemoveCircleOutlineOutlinedIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  );
};

interface AddEntryButtonProps {
  label: string;
  disabled: boolean;
  onAdd: () => void;
}

/** The add button under a list of entry rows: one look for all of them. */
export const AddEntryButton: React.FC<AddEntryButtonProps> = ({
  label,
  disabled,
  onAdd,
}) => (
  <Button
    size="small"
    variant="outlined"
    startIcon={<AddIcon />}
    disabled={disabled}
    onClick={onAdd}
    sx={{ alignSelf: "flex-start", mt: 1 }}
  >
    {label}
  </Button>
);
