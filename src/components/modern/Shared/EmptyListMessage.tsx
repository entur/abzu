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

import { Typography } from "@mui/material";
import { useIntl } from "react-intl";

interface EmptyListMessageProps {
  messageId: string;
  /** False inside a padded form or dialog; true for a full-width list. */
  inset?: boolean;
}

/** The one empty-list message (C5): left-aligned, quiet, row padding. */
export const EmptyListMessage = ({
  messageId,
  inset = true,
}: EmptyListMessageProps) => {
  const { formatMessage } = useIntl();
  return (
    <Typography
      variant="body2"
      sx={{ color: "text.secondary", py: inset ? 1.5 : 1, px: inset ? 2 : 0 }}
    >
      {formatMessage({ id: messageId })}
    </Typography>
  );
};
