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
import React from "react";
import { SettingIndicator } from "./SettingIndicator";

const ITEM_FONT_SIZE = "0.875rem";
const ITEM_MIN_HEIGHT = 40;
const INDICATOR_COLUMN_WIDTH = 32;

type SettingMenuItemVariant = "checkbox" | "radio";

const ROLE_BY_VARIANT: Record<SettingMenuItemVariant, string> = {
  checkbox: "menuitemcheckbox",
  radio: "menuitemradio",
};

/** The look of one row in a map panel menu (C7). */
export const settingMenuItemSx = {
  py: 1,
  px: 1.5,
  borderRadius: 1,
  mb: 0.5,
  fontSize: ITEM_FONT_SIZE,
  minHeight: ITEM_MIN_HEIGHT,
  display: "flex",
  alignItems: "center",
  "&:hover": { backgroundColor: "action.hover" },
} as const;

interface SettingMenuItemProps {
  label: string;
  onClick: () => void;
  /** On/off state; leave out for a row that opens something instead. */
  checked?: boolean;
  /** "radio" for a list where only one row can be on (base maps). */
  variant?: SettingMenuItemVariant;
  /** Shown instead of the on/off mark, for a row without one. */
  icon?: React.ReactNode;
}

/**
 * One row in a map panel menu (layers, preferences): the on/off mark or an
 * icon, then the label, which wraps rather than being cut off.
 */
export const SettingMenuItem = ({
  label,
  onClick,
  checked,
  variant = "checkbox",
  icon,
}: SettingMenuItemProps) => {
  const isToggle = checked !== undefined;
  return (
    <MenuItem
      role={isToggle ? ROLE_BY_VARIANT[variant] : "menuitem"}
      aria-checked={isToggle ? checked : undefined}
      onClick={onClick}
      sx={settingMenuItemSx}
    >
      <ListItemIcon sx={{ minWidth: INDICATOR_COLUMN_WIDTH }}>
        {isToggle ? (
          <SettingIndicator variant={variant} checked={checked} />
        ) : (
          icon
        )}
      </ListItemIcon>
      <ListItemText
        primary={label}
        slotProps={{
          primary: { sx: { fontSize: ITEM_FONT_SIZE, whiteSpace: "normal" } },
        }}
      />
    </MenuItem>
  );
};
