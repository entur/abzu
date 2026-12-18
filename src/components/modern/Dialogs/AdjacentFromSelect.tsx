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

import { MenuItem, TextField } from "@mui/material";
import { useIntl } from "react-intl";

interface AdjacentFromOption {
  id: string;
  name: string;
}

interface AdjacentFromSelectProps {
  options: AdjacentFromOption[];
  value: string;
  onChange: (stopPlaceId: string) => void;
}

/**
 * Which child to connect from, when the dialog is opened from the
 * multimodal stop's drawer rather than from one child's map popup (WB5).
 */
export const AdjacentFromSelect = ({
  options,
  value,
  onChange,
}: AdjacentFromSelectProps) => {
  const { formatMessage } = useIntl();
  return (
    <TextField
      select
      fullWidth
      size="small"
      label={formatMessage({ id: "connect_to_adjacent_stop_from" })}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      sx={{ mb: 2 }}
    >
      {options.map((option) => (
        <MenuItem key={option.id} value={option.id}>
          {`${option.name || formatMessage({ id: "is_missing_name" })} · ${option.id}`}
        </MenuItem>
      ))}
    </TextField>
  );
};
