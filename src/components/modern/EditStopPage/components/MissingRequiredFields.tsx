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

import { Box, Typography } from "@mui/material";
import { useIntl } from "react-intl";
import { isNameMissing } from "../../Shared/StopNameAndType";

interface MissingRequiredFieldsProps {
  stopPlace: { name?: string | null; stopPlaceType?: string | null } | null;
}

/**
 * The fields a stop place still needs before it can be saved, listed under
 * the "missing at least one required field:" sentence (EB). Mirrors the
 * check in useStopPlaceSave.
 */
export const MissingRequiredFields = ({
  stopPlace,
}: MissingRequiredFieldsProps) => {
  const { formatMessage } = useIntl();
  const missingLabelIds = [
    isNameMissing(stopPlace?.name) && "name",
    !stopPlace?.stopPlaceType && "stopPlaceType",
  ].filter((labelId): labelId is string => !!labelId);

  if (missingLabelIds.length === 0) return null;
  return (
    <Box component="ul" sx={{ mt: 0, mb: 3, pl: 3 }}>
      {missingLabelIds.map((labelId) => (
        <Typography component="li" variant="body1" key={labelId}>
          {formatMessage({ id: labelId })}
        </Typography>
      ))}
    </Box>
  );
};
