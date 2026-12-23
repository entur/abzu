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
import React from "react";
import { useIntl } from "react-intl";
import {
  PendingRemovalRow,
  type RemovedElement,
} from "../../../Shared/ElementStatus";
import { AlternativeName } from "../types";
import { AltNameLabel } from "./AltNameLabel";
import { AltNameListItem } from "./AltNameListItem";

export interface AltNamesListProps {
  altNames: AlternativeName[];
  disabled?: boolean;
  onEdit: (index: number) => void;
  onRemove: (index: number) => void;
  /** Saved names removed in the draft, listed as pending rows (W3). */
  removedAltNames: RemovedElement<AlternativeName>[];
  onRestore: (originalIndex: number) => void;
}

/**
 * List of all alternative names, then the staged removals with Restore
 */
export const AltNamesList: React.FC<AltNamesListProps> = ({
  altNames,
  disabled,
  onEdit,
  onRemove,
  removedAltNames,
  onRestore,
}) => {
  const { formatMessage } = useIntl();

  return (
    <Box sx={{ mb: 3, maxHeight: 300, overflowY: "auto" }}>
      {altNames.map((altName, index) => (
        <AltNameListItem
          key={`altName-${index}`}
          altName={altName}
          index={index}
          disabled={disabled}
          onEdit={onEdit}
          onRemove={onRemove}
        />
      ))}
      {removedAltNames.map(({ element, originalIndex }) => (
        <PendingRemovalRow
          key={`removed-altName-${originalIndex}`}
          sx={{ px: 0 }}
          onRestore={disabled ? undefined : () => onRestore(originalIndex)}
        >
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <AltNameLabel altName={element} />
          </Box>
        </PendingRemovalRow>
      ))}
      {altNames.length === 0 && removedAltNames.length === 0 && (
        <Typography
          variant="body2"
          sx={{ textAlign: "center", py: 2, color: "text.secondary" }}
        >
          {formatMessage({ id: "alternative_names_no" })}
        </Typography>
      )}
    </Box>
  );
};
