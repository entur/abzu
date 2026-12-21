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

import { Box, Tooltip } from "@mui/material";
import { ReactElement } from "react";

interface DisabledReasonTooltipProps {
  /** Why the wrapped control is disabled; no tooltip when null. */
  reason: string | null;
  children: ReactElement;
  /** For a full-width button, e.g. in a map popup. */
  fullWidth?: boolean;
}

/**
 * Says why a control is disabled. A disabled button fires no mouse events,
 * so the tooltip listens on a wrapper instead; the wrapper is only added
 * while there is a reason, so the layout is unchanged otherwise. The reason
 * is the wrapper's description, not its name, so a screen reader still
 * names the button inside (C10).
 */
export const DisabledReasonTooltip = ({
  reason,
  children,
  fullWidth = false,
}: DisabledReasonTooltipProps) => {
  if (!reason) return children;
  return (
    <Tooltip title={reason} describeChild>
      <Box
        component="span"
        tabIndex={0}
        sx={{ display: fullWidth ? "flex" : "inline-flex" }}
      >
        {children}
      </Box>
    </Tooltip>
  );
};
