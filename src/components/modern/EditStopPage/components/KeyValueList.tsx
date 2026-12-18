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

import { Box, Divider, List, ListItem, Typography } from "@mui/material";
import React from "react";
import { useIntl } from "react-intl";
import { PendingRemovalRow } from "../../Shared/ElementStatus";
import type { KeyValue } from "../hooks/useKeyValueForm";
import { KeyValueRow } from "./KeyValueRow";

const VALUE_SEPARATOR = ", ";

interface KeyValueListProps {
  keyValues: KeyValue[];
  /** Saved keys removed in the draft, listed as pending rows. */
  removedKeyValues: KeyValue[];
  disabled: boolean;
  onEdit: (keyValue: KeyValue) => void;
  onRemove: (key: string) => void;
  onRestore: (key: string) => void;
}

/** The keys of a stop place or quay, then its staged key removals (W3). */
export const KeyValueList = ({
  keyValues,
  removedKeyValues,
  disabled,
  onEdit,
  onRemove,
  onRestore,
}: KeyValueListProps) => {
  const { formatMessage } = useIntl();

  if (keyValues.length === 0 && removedKeyValues.length === 0) {
    return (
      <Typography variant="body2" sx={{ color: "text.secondary", py: 1 }}>
        {formatMessage({ id: "key_values_no" })}
      </Typography>
    );
  }

  return (
    <List dense disablePadding>
      {keyValues.map((keyValue, index) => (
        <React.Fragment key={`${keyValue.key}-${index}`}>
          <ListItem disableGutters>
            <Box sx={{ width: "100%" }}>
              <KeyValueRow
                keyValue={keyValue}
                disabled={disabled}
                onEdit={() => onEdit(keyValue)}
                onRemove={() => onRemove(keyValue.key)}
              />
            </Box>
          </ListItem>
          <Divider component="li" />
        </React.Fragment>
      ))}
      {removedKeyValues.map((keyValue) => (
        <React.Fragment key={`removed-${keyValue.key}`}>
          <ListItem disableGutters>
            <PendingRemovalRow
              sx={{ width: "100%", px: 1, borderBottom: 0 }}
              onRestore={disabled ? undefined : () => onRestore(keyValue.key)}
            >
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {keyValue.key}
              </Typography>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                {keyValue.values.join(VALUE_SEPARATOR)}
              </Typography>
            </PendingRemovalRow>
          </ListItem>
          <Divider component="li" />
        </React.Fragment>
      ))}
    </List>
  );
};
