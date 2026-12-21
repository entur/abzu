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

import CloseIcon from "@mui/icons-material/Close";
import { Box, Divider, IconButton, Tooltip } from "@mui/material";
import React from "react";
import { useIntl } from "react-intl";
import { useElementStatusEnabled } from "../ElementStatus";
import { PanelToggleIcon } from "../PanelToggleIcon";
import { EntityHeaderTitle } from "./EntityHeaderTitle";
import { MODALITY_ICON_SIZE } from "../modalityIconSizes";

/** The icon slot's size; MUI icons passed in should use it as their font size. */
export const ENTITY_HEADER_ICON_SIZE = MODALITY_ICON_SIZE.large;

interface EntityHeaderProps {
  /** The entity type's icon, centred in a fixed-size slot. */
  icon: React.ReactNode;
  /** The live name, so the header and the name field never disagree. */
  title: string;
  /** Whether the name has an unsaved edit; shown only with the setting on. */
  isTitleDirty: boolean;
  placeLine?: React.ReactNode;
  id?: string;
  centerMapButton: React.ReactNode;
  favouriteButton?: React.ReactNode;
  /** True = drawer open, so the toggle collapses it. */
  isExpanded: boolean;
  onToggle: () => void;
  /** The close (X) button; not rendered when undefined. */
  onClose?: () => void;
  /** E.g. the expired or older-version banner, under the header row. */
  banner?: React.ReactNode;
}

/**
 * The header of every editor, in both the expanded drawer and the minimized
 * bar:
 *
 *   [icon] [name · place · id] [centre] [★] | [expand/collapse] [X]
 *   [banner — optional]
 *
 * The divider separates actions on the entity from actions on the panel.
 */
export const EntityHeader = ({
  icon,
  title,
  isTitleDirty,
  placeLine,
  id,
  centerMapButton,
  favouriteButton,
  isExpanded,
  onToggle,
  onClose,
  banner,
}: EntityHeaderProps) => {
  const { formatMessage } = useIntl();
  const isStatusEnabled = useElementStatusEnabled();

  return (
    <>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          px: 1,
          py: 0.5,
          minHeight: 48,
          gap: 0.5,
        }}
      >
        <Box
          sx={{
            flexShrink: 0,
            width: ENTITY_HEADER_ICON_SIZE,
            height: ENTITY_HEADER_ICON_SIZE,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {icon}
        </Box>

        <EntityHeaderTitle
          title={title}
          showUnsavedDot={isStatusEnabled && isTitleDirty}
          placeLine={placeLine}
          id={id}
        />

        <Box sx={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
          {centerMapButton}
          {favouriteButton}
        </Box>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 1 }} />

        <Box sx={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
          <Tooltip
            title={formatMessage({ id: isExpanded ? "collapse" : "expand" })}
          >
            <IconButton size="small" onClick={onToggle}>
              <PanelToggleIcon isExpanded={isExpanded} />
            </IconButton>
          </Tooltip>

          {onClose && (
            <Tooltip title={formatMessage({ id: "close" })}>
              <IconButton size="small" onClick={onClose}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>

      {banner}
    </>
  );
};
