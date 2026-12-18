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

import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import LinkOffIcon from "@mui/icons-material/LinkOff";
import { Box, IconButton, Tooltip } from "@mui/material";
import { useIntl } from "react-intl";
import { ChildStopPlaceListItemProps } from "../types";
import { ChildStopLabel } from "./ChildStopLabel";

/**
 * Child stop place row — matches QuayItem row style. Clicking the row
 * navigates to the child stop place (a different entity), unlike quay/parking
 * rows which focus in place. Detach is staged and needs no confirm (W3).
 */
export const ChildStopItem: React.FC<ChildStopPlaceListItemProps> = ({
  child,
  onNavigate,
  onRemove,
  disabled = false,
}) => {
  const { formatMessage } = useIntl();
  const removeLabel = formatMessage({ id: "remove_stop_from_parent_title" });

  return (
    <Box
      onClick={() => onNavigate(child.id, child.name)}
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
        <ChildStopLabel child={child} />
      </Box>
      {onRemove && (
        <Tooltip title={removeLabel}>
          <span onClick={(event) => event.stopPropagation()}>
            <IconButton
              aria-label={removeLabel}
              size="small"
              disabled={disabled}
              onClick={() => onRemove(child.id)}
              sx={{ ml: 0.5 }}
            >
              <LinkOffIcon fontSize="small" />
            </IconButton>
          </span>
        </Tooltip>
      )}

      <ChevronRightIcon fontSize="small" color="action" />
    </Box>
  );
};
