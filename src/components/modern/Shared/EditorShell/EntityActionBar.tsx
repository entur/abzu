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

import SaveIcon from "@mui/icons-material/Save";
import UndoIcon from "@mui/icons-material/Undo";
import { Box, Button, Divider, Typography } from "@mui/material";
import React from "react";
import { useIntl } from "react-intl";
import {
  EntityRemoveButton,
  type EntityRemoveAction,
} from "./EntityRemoveButton";

interface EntityActionBarProps {
  /** Delete or deactivate, on the left; omitted when not offered. */
  removeAction?: EntityRemoveAction;
  canEdit: boolean;
  isModified: boolean;
  /** Each editor keeps its own rule for when there is nothing to discard. */
  isDiscardDisabled: boolean;
  onDiscard: () => void;
  isSaveDisabled: boolean;
  /** A verb that names the entity, e.g. "Save group". */
  saveLabelId: string;
  onSave: () => void;
  /** A full-width note above the buttons, e.g. why Save is disabled. */
  caption?: string;
  /** Draws the divider above the bar; it goes away with the bar. */
  withDivider?: boolean;
}

/**
 * The action bar of every editor: delete or deactivate on the left, Discard
 * and Save on the right. Shared by the expanded panel and the minimized bar,
 * so collapsing never hides unsaved changes or the means to save them.
 */
export const EntityActionBar = ({
  removeAction,
  canEdit,
  isModified,
  isDiscardDisabled,
  onDiscard,
  isSaveDisabled,
  saveLabelId,
  onSave,
  caption,
  withDivider = false,
}: EntityActionBarProps) => {
  const { formatMessage } = useIntl();
  /* Discard stays while there is something to discard, even if editing is no
     longer allowed: losing it locked users in with their changes (F-106). */
  const showDiscard = canEdit || isModified;

  /* Nothing to offer (e.g. an older version, or read-only): no bar, rather
     than an empty band at the bottom of the drawer. */
  if (!removeAction && !showDiscard) return null;

  return (
    <>
      {withDivider && <Divider />}
      <Box
        sx={{
          display: "flex",
          gap: 1,
          px: 2,
          py: 1.5,
          bgcolor: "background.paper",
          flexWrap: "wrap",
          flexShrink: 0,
        }}
      >
        {caption && canEdit && (
          <Typography
            variant="caption"
            sx={{ color: "text.secondary", width: "100%" }}
          >
            {caption}
          </Typography>
        )}
        {removeAction && (
          <EntityRemoveButton action={removeAction} isModified={isModified} />
        )}
        {showDiscard && (
          <Button
            variant="outlined"
            size="small"
            startIcon={<UndoIcon />}
            onClick={onDiscard}
            disabled={isDiscardDisabled}
            sx={{ ml: "auto" }}
          >
            {formatMessage({ id: "undo_changes" })}
          </Button>
        )}
        {canEdit && (
          <Button
            variant="contained"
            color="primary"
            size="small"
            startIcon={<SaveIcon />}
            onClick={onSave}
            disabled={isSaveDisabled}
          >
            {formatMessage({ id: saveLabelId })}
          </Button>
        )}
      </Box>
    </>
  );
};
