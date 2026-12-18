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

import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import LinkOffIcon from "@mui/icons-material/LinkOff";
import { Box, IconButton, Tooltip } from "@mui/material";
import { useIntl } from "react-intl";
import { LoadingDialog, useNavigateToStopPlace } from "../../Shared";
import { StopPlaceListItemProps } from "../types";
import { GroupMemberLabel } from "./GroupMemberLabel";

/**
 * Stop place list item — matches QuayItem row style.
 * Clicking the row fetches and navigates to the stop place (with loading feedback).
 * Remove is staged and needs no confirm: the member stays listed with
 * Restore until Save (W3), as when it is removed from a map popup.
 */
export const StopPlaceListItem: React.FC<StopPlaceListItemProps> = ({
  stopPlace,
  onRemove,
  disabled = false,
}) => {
  const { formatMessage } = useIntl();
  const { loading, loadingName, navigateTo } = useNavigateToStopPlace();
  const removeLabel = formatMessage({ id: "remove_from_group" });

  return (
    <>
      <LoadingDialog
        open={loading}
        message={
          loadingName
            ? `${formatMessage({ id: "loading" })} ${loadingName}`
            : formatMessage({ id: "loading" })
        }
      />

      <Box
        onClick={() => navigateTo(stopPlace.id, stopPlace.name)}
        sx={{
          display: "flex",
          alignItems: "center",
          px: 2,
          py: 1,
          borderBottom: "1px solid",
          borderColor: "divider",
          cursor: "pointer",
          "&:hover": { bgcolor: "action.hover" },
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <GroupMemberLabel stopPlace={stopPlace} />
        </Box>

        {onRemove && (
          <Tooltip title={removeLabel}>
            <span onClick={(event) => event.stopPropagation()}>
              <IconButton
                size="small"
                disabled={disabled}
                aria-label={removeLabel}
                onClick={() => onRemove(stopPlace.id)}
                sx={{ ml: 0.5 }}
              >
                <LinkOffIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        )}

        <ChevronRightIcon fontSize="small" color="action" />
      </Box>
    </>
  );
};
