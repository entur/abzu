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

import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import EventBusyIcon from "@mui/icons-material/EventBusy";
import SaveIcon from "@mui/icons-material/Save";
import UndoIcon from "@mui/icons-material/Undo";
import { Box, Button, Divider } from "@mui/material";
import { useIntl } from "react-intl";
import { DisabledReasonTooltip } from "../../Shared/DisabledReasonTooltip";
import { saveLabelId } from "../../EditStopPage/utils/stopPlaceActionRules";
import { ParentStopPlaceActionsProps } from "../types";

/**
 * Actions section for parent stop place
 * Matches EditStopPage footer pattern: Terminate left, Undo+Save right
 */
export const ParentStopPlaceActions: React.FC<ParentStopPlaceActionsProps> = ({
  hasId,
  isModified,
  canEdit,
  canDelete,
  hasName,
  hasExpired,
  hasChildren,
  onTerminate,
  onUndo,
  onSave,
}) => {
  const { formatMessage } = useIntl();

  const isSaveDisabled =
    !hasName ||
    (!hasId && !hasChildren) ||
    (!isModified && !hasExpired) ||
    !canEdit;

  const isUndoDisabled = !isModified && (!hasExpired || !canEdit);

  return (
    <>
      <Divider />
      <Box
        sx={{
          display: "flex",
          gap: 1,
          px: 2,
          py: 1.5,
          bgcolor: "background.paper",
          flexWrap: "wrap",
        }}
      >
        {/* Edit rights are enough to deactivate; an expired stop can only be
            deleted, which needs delete rights (see canOfferTerminate). */}
        {hasId && canEdit && (!hasExpired || canDelete) && (
          /* Deactivating or deleting replaces the draft with the server's
             copy, so unsaved edits would be lost without a word (WB2). */
          <DisabledReasonTooltip
            reason={
              isModified ? formatMessage({ id: "save_or_discard_first" }) : null
            }
          >
            <Button
              variant="outlined"
              color={hasExpired ? "error" : "warning"}
              // warning.main text is too pale on white; .dark keeps it readable.
              sx={
                hasExpired || isModified
                  ? undefined
                  : { color: "warning.dark", borderColor: "warning.dark" }
              }
              size="small"
              startIcon={
                /* Deactivating can be undone (F-41); deleting can not (F-73). */
                hasExpired ? <DeleteForeverIcon /> : <EventBusyIcon />
              }
              onClick={onTerminate}
              disabled={isModified}
            >
              {formatMessage({
                id: hasExpired ? "delete_stop_place" : "terminate_stop_place",
              })}
            </Button>
          </DisabledReasonTooltip>
        )}
        {/* Discard stays while there is something to discard (F-106). */}
        {(canEdit || isModified) && (
          <Button
            variant="outlined"
            size="small"
            startIcon={<UndoIcon />}
            onClick={onUndo}
            disabled={isUndoDisabled}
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
            {formatMessage({ id: saveLabelId(isModified, hasExpired) })}
          </Button>
        )}
      </Box>
    </>
  );
};
