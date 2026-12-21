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

import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { Chip, Tooltip } from "@mui/material";
import { useIntl } from "react-intl";

interface ExpiredChipProps {
  /** An i18n key for a tooltip that says what to do about it. */
  hintId?: string;
}

/**
 * The one way to mark something expired inside a list or panel (C6). The
 * editor's own expired state is the header banner (`StopStatusBanner`).
 */
export const ExpiredChip = ({ hintId }: ExpiredChipProps) => {
  const { formatMessage } = useIntl();
  const chip = (
    <Chip
      icon={<WarningAmberIcon />}
      label={formatMessage({ id: "has_expired" })}
      color="warning"
      size="small"
      sx={{ flexShrink: 0 }}
    />
  );
  if (!hintId) return chip;
  return (
    <Tooltip title={formatMessage({ id: hintId })} arrow describeChild>
      {chip}
    </Tooltip>
  );
};
