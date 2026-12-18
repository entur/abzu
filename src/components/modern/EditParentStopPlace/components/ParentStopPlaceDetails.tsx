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

import HistoryIcon from "@mui/icons-material/History";
import LabelIcon from "@mui/icons-material/Label";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import ShortTextIcon from "@mui/icons-material/ShortText";
import WarningIcon from "@mui/icons-material/Warning";
import {
  Box,
  Button,
  Divider,
  IconButton,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useIntl } from "react-intl";
import { ImportedId, StopPlaceMembership, TagTray } from "../../Shared";
import { ParentStopPlaceDetailsProps } from "../types";
import { StopPostalAddressFields } from "../../Shared/StopDetails/StopPostalAddressFields";
import { isNameMissing } from "../../Shared/StopNameAndType";
import { useIsViewingOlderVersion } from "../../Shared/StopStatus";
import {
  DirtyLabel,
  useElementStatusEnabled,
  useStopPlaceDirtyKeys,
} from "../../Shared/ElementStatus";

/**
 * Details section for parent stop place
 * Matches EditStopPage field and button-row patterns
 */
export const ParentStopPlaceDetails: React.FC<ParentStopPlaceDetailsProps> = ({
  name,
  description,
  url,
  location,
  hasExpired,
  version,
  tags,
  importedId,
  belongsToGroup,
  groups,
  canEdit,
  onNameChange,
  onDescriptionChange,
  onUrlChange,
  onOpenAltNames,
  onOpenTags,
  onOpenCoordinates,
  onOpenVersions,
}) => {
  const { formatMessage } = useIntl();
  // An older version from the history is not "expired" (F-42).
  const isViewingOlderVersion = useIsViewingOlderVersion();
  // Same field marks as the stop editor, behind the same setting (F-38).
  const isStatusEnabled = useElementStatusEnabled();
  const dirtyKeys = useStopPlaceDirtyKeys();
  const isDirty = (key: string) => isStatusEnabled && dirtyKeys.has(key);
  const isParentNameMissing = isNameMissing(name);

  return (
    <Box sx={{ p: 2, display: "flex", flexDirection: "column", gap: 1.5 }}>
      {/* Expired Warning */}
      {hasExpired && !isViewingOlderVersion && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <WarningIcon sx={{ color: "warning.main", fontSize: "1rem" }} />
          <Typography variant="caption" sx={{ color: "error.main" }}>
            {formatMessage({ id: "stop_has_expired" })}
          </Typography>
        </Box>
      )}

      {/* Tags display */}
      {tags && tags.length > 0 && <TagTray tags={tags.map((t) => t.name)} />}

      {/* Imported ID */}
      {importedId && (
        <ImportedId
          id={importedId}
          text={formatMessage({ id: "local_reference" })}
        />
      )}

      {/* Group memberships — layout chosen under Utseende. A parent stop place
          has no parent of its own, so only groups are passed. */}
      {belongsToGroup && <StopPlaceMembership groups={groups} />}

      {/* Set Centroid (if no location) */}
      {!location && (
        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <Tooltip title={formatMessage({ id: "set_centroid" })} arrow>
            <span>
              <IconButton
                size="small"
                onClick={onOpenCoordinates}
                disabled={!canEdit}
              >
                <MyLocationIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        </Box>
      )}

      {/* Name */}
      <TextField
        label={
          <DirtyLabel dirty={isDirty("name")}>
            {formatMessage({ id: "name" })}
          </DirtyLabel>
        }
        value={name}
        onChange={(e) => onNameChange(e.target.value)}
        disabled={!canEdit}
        fullWidth
        required
        error={isParentNameMissing}
        helperText={
          isParentNameMissing ? formatMessage({ id: "name_is_required" }) : ""
        }
        variant="outlined"
        size="small"
      />

      {/* Description */}
      <TextField
        label={
          <DirtyLabel dirty={isDirty("description")}>
            {formatMessage({ id: "description" })}
          </DirtyLabel>
        }
        value={description || ""}
        onChange={(e) => onDescriptionChange(e.target.value)}
        disabled={!canEdit}
        fullWidth
        multiline
        rows={2}
        variant="outlined"
        size="small"
      />

      {/* URL (optional, feature-flagged in legacy) */}
      {url !== undefined && (
        <TextField
          label={
            <DirtyLabel dirty={isDirty("url")}>
              {formatMessage({ id: "url" })}
            </DirtyLabel>
          }
          value={url || ""}
          onChange={(e) => onUrlChange(e.target.value)}
          disabled={!canEdit}
          fullWidth
          variant="outlined"
          size="small"
        />
      )}

      {/* Postal address, behind its feature flag (legacy parity) */}
      <StopPostalAddressFields canEdit={canEdit} />

      {/* Button row: Alt Names + Tags + Version */}
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
        <Button
          size="small"
          startIcon={<ShortTextIcon fontSize="small" />}
          onClick={onOpenAltNames}
          variant="outlined"
        >
          {formatMessage({ id: "alternative_names" })}
        </Button>
        {canEdit && (
          <Button
            size="small"
            startIcon={<LabelIcon fontSize="small" />}
            onClick={onOpenTags}
            variant="outlined"
          >
            {formatMessage({ id: "tags" })}
          </Button>
        )}
        {version !== undefined && version !== null && (
          <Button
            size="small"
            startIcon={<HistoryIcon fontSize="small" />}
            onClick={onOpenVersions}
            variant="outlined"
          >
            {formatMessage({ id: "version" })} {version}
          </Button>
        )}
      </Box>

      <Divider />
    </Box>
  );
};
