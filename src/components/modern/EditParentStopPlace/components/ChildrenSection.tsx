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

import AccountTreeIcon from "@mui/icons-material/AccountTree";
import LinkIcon from "@mui/icons-material/Link";
import {
  Box,
  CircularProgress,
  Collapse,
  Divider,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useIntl } from "react-intl";
import { ChildStopPlace } from "../types";
import { ChildStopItem } from "./ChildStopItem";
import { CollapsibleSectionHeader } from "../../Shared/CollapsibleSectionHeader";
import { useStagedChildMarkers } from "../../Map/hooks/useStagedChildMarkers";
import {
  DirtyBadge,
  PendingRemovalRow,
  useElementStatusEnabled,
} from "../../Shared/ElementStatus";
import { useRemovedChildren } from "../hooks/useRemovedChildren";
import { ChildStopLabel } from "./ChildStopLabel";
import { LastChildWarning } from "./LastChildWarning";

interface ChildrenSectionProps {
  children: ChildStopPlace[];
  canEdit: boolean;
  isLoading?: boolean;
  onAddChildren: () => void;
  onRemoveChild: (stopPlaceId: string) => void;
  navigateTo: (id: string, name: string) => void;
}

export const ChildrenSection: React.FC<ChildrenSectionProps> = ({
  children,
  canEdit,
  isLoading,
  onAddChildren,
  onRemoveChild,
  navigateTo,
}) => {
  const { formatMessage } = useIntl();
  // Attached or detached children not saved yet, like the quay list's dot (F-38).
  const isStatusEnabled = useElementStatusEnabled();
  const { addedChildIds, detachedChildren } = useStagedChildMarkers();
  const hasStagedChildChanges =
    isStatusEnabled && (addedChildIds.size > 0 || detachedChildren.length > 0);
  const { removedChildren, isLastSavedChildRemoved, restoreChild } =
    useRemovedChildren();
  const [expanded, setExpanded] = useState(false);
  const isEmpty = children.length === 0 && removedChildren.length === 0;

  return (
    <>
      <CollapsibleSectionHeader
        icon={
          <DirtyBadge dirty={hasStagedChildChanges}>
            <AccountTreeIcon fontSize="small" color="action" />
          </DirtyBadge>
        }
        title={formatMessage({ id: "children" })}
        count={children.length}
        expanded={expanded}
        onToggle={() => setExpanded((v) => !v)}
        action={{
          label: formatMessage({ id: "attach" }),
          tooltip: formatMessage({ id: "attach_stop_place" }),
          icon: <LinkIcon fontSize="small" />,
          onClick: onAddChildren,
          disabled: !canEdit || isLoading,
        }}
      />

      <Collapse in={expanded}>
        <Divider />
        {isLoading && (
          <Box sx={{ display: "flex", justifyContent: "center", p: 2 }}>
            <CircularProgress size={24} />
          </Box>
        )}
        {!isLoading && isEmpty && (
          <Box sx={{ p: 3, textAlign: "center", color: "text.secondary" }}>
            <Typography variant="body2">
              {formatMessage({ id: "no_children" })}
            </Typography>
          </Box>
        )}
        {children.map((child) => (
          <ChildStopItem
            key={child.id}
            child={child}
            onNavigate={navigateTo}
            onRemove={canEdit ? onRemoveChild : undefined}
          />
        ))}
        {/* Detached children stay listed until Save; the last-child warning
            sits on the first of them when no saved child is left (W3). */}
        {removedChildren.map((child, position) => (
          <PendingRemovalRow
            key={`removed-${child.id}`}
            onRestore={canEdit ? () => restoreChild(child.id) : undefined}
            consequence={
              isLastSavedChildRemoved && position === 0 ? (
                <LastChildWarning />
              ) : undefined
            }
          >
            <ChildStopLabel child={child} />
          </PendingRemovalRow>
        ))}
      </Collapse>
    </>
  );
};
