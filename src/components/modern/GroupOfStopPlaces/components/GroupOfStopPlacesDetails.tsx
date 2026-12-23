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

import { Box, TextField } from "@mui/material";
import { useIntl } from "react-intl";
import { DirtyLabel } from "../../Shared/ElementStatus";
import { isNameMissing } from "../../Shared/StopNameAndType";
import { useGroupFieldDirty } from "../hooks/useGroupFieldDirty";
import { GroupOfStopPlacesDetailsProps } from "../types";
import { PurposeOfGroupingField } from "./PurposeOfGroupingField";

/**
 * Details form component for group of stop places
 * Shows name, description and purpose of grouping
 */
export const GroupOfStopPlacesDetails: React.FC<
  GroupOfStopPlacesDetailsProps
> = ({ name, description, canEdit, onNameChange, onDescriptionChange }) => {
  const { formatMessage } = useIntl();
  const isDirty = useGroupFieldDirty();
  const isGroupNameMissing = isNameMissing(name);

  return (
    <Box sx={{ p: 2, display: "flex", flexDirection: "column", gap: 2 }}>
      <TextField
        label={
          <DirtyLabel dirty={isDirty.name}>
            {formatMessage({ id: "name" })}
          </DirtyLabel>
        }
        value={name}
        onChange={(e) => onNameChange(e.target.value)}
        disabled={!canEdit}
        fullWidth
        required
        error={isGroupNameMissing}
        helperText={
          isGroupNameMissing ? formatMessage({ id: "name_is_required" }) : ""
        }
        variant="outlined"
        size="small"
      />
      <TextField
        label={
          <DirtyLabel dirty={isDirty.description}>
            {formatMessage({ id: "description" })}
          </DirtyLabel>
        }
        value={description || ""}
        onChange={(e) => onDescriptionChange(e.target.value)}
        disabled={!canEdit}
        fullWidth
        multiline
        rows={3}
        variant="outlined"
        size="small"
      />
      <PurposeOfGroupingField
        canEdit={canEdit}
        isDirty={isDirty.purposeOfGrouping}
      />
    </Box>
  );
};
