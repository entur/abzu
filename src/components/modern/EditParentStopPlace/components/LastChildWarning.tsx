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

import { Alert, Typography } from "@mui/material";
import { useIntl } from "react-intl";

/**
 * Inline on a detached child's pending row when no saved child is left:
 * saving then expires the multimodal stop place (W3).
 */
export const LastChildWarning = () => {
  const { formatMessage } = useIntl();

  return (
    <Alert severity="warning">
      <Typography variant="body2">
        {formatMessage({ id: "last_child_warning_first" })}
      </Typography>
      <Typography variant="body2">
        {formatMessage({ id: "last_child_warning_second" })}
      </Typography>
    </Alert>
  );
};
