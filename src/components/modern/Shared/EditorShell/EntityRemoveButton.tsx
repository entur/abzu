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

import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import EventBusyIcon from "@mui/icons-material/EventBusy";
import { Button } from "@mui/material";
import { useIntl } from "react-intl";
import { DisabledReasonTooltip } from "../DisabledReasonTooltip";

/** warning.main text is too pale on white; .dark keeps it readable. */
const READABLE_WARNING_SX = {
  color: "warning.dark",
  borderColor: "warning.dark",
};

export interface EntityRemoveAction {
  labelId: string;
  /**
   * Deleting can not be undone (F-73) and reads as an error; deactivating can
   * (F-41) and reads as a warning.
   */
  isIrreversible: boolean;
  onClick: () => void;
}

interface EntityRemoveButtonProps {
  action: EntityRemoveAction;
  isModified: boolean;
}

/**
 * Delete or deactivate. Disabled while there are unsaved edits: both replace
 * the draft with the server's copy, so the edits would be lost without a
 * word (WB2).
 */
export const EntityRemoveButton = ({
  action,
  isModified,
}: EntityRemoveButtonProps) => {
  const { formatMessage } = useIntl();
  const { labelId, isIrreversible, onClick } = action;
  const isReadableWarning = !isIrreversible && !isModified;

  return (
    <DisabledReasonTooltip
      reason={
        isModified ? formatMessage({ id: "save_or_discard_first" }) : null
      }
    >
      <Button
        variant="outlined"
        color={isIrreversible ? "error" : "warning"}
        sx={isReadableWarning ? READABLE_WARNING_SX : undefined}
        size="small"
        startIcon={isIrreversible ? <DeleteForeverIcon /> : <EventBusyIcon />}
        onClick={onClick}
        disabled={isModified}
      >
        {formatMessage({ id: labelId })}
      </Button>
    </DisabledReasonTooltip>
  );
};
