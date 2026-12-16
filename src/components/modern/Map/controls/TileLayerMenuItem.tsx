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

import { ListItemIcon, ListItemText, MenuItem } from "@mui/material";
import { SettingIndicator } from "../../Shared";

const ITEM_FONT_SIZE = "0.875rem";
const ITEM_MIN_HEIGHT = 40;
const INDICATOR_COLUMN_WIDTH = 32;

type TileLayerMenuItemVariant = "checkbox" | "radio";

const ROLE_BY_VARIANT: Record<TileLayerMenuItemVariant, string> = {
  checkbox: "menuitemcheckbox",
  radio: "menuitemradio",
};

interface TileLayerMenuItemProps {
  name: string;
  checked: boolean;
  onClick: () => void;
  /** "radio" for a list where only one row can be on (base maps). */
  variant?: TileLayerMenuItemVariant;
}

export const TileLayerMenuItem = ({
  name,
  checked,
  onClick,
  variant = "checkbox",
}: TileLayerMenuItemProps) => (
  <MenuItem
    role={ROLE_BY_VARIANT[variant]}
    aria-checked={checked}
    onClick={onClick}
    sx={{
      py: 1,
      px: 1.5,
      borderRadius: 1,
      mb: 0.5,
      fontSize: ITEM_FONT_SIZE,
      minHeight: ITEM_MIN_HEIGHT,
      display: "flex",
      alignItems: "center",
      "&:hover": { backgroundColor: "action.hover" },
    }}
  >
    <ListItemIcon sx={{ minWidth: INDICATOR_COLUMN_WIDTH }}>
      <SettingIndicator variant={variant} checked={checked} />
    </ListItemIcon>
    <ListItemText
      primary={name}
      slotProps={{ primary: { sx: { fontSize: ITEM_FONT_SIZE } } }}
    />
  </MenuItem>
);
