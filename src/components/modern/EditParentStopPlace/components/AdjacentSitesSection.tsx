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

import { Collapse, Divider, Typography } from "@mui/material";
import { useState } from "react";
import { useIntl } from "react-intl";
import { AdjacentSite } from "../types";
import { AdjacentSiteItem } from "./AdjacentSiteItem";
import { CollapsibleSectionHeader } from "../../Shared/CollapsibleSectionHeader";
import { PendingRemovalRow } from "../../Shared/ElementStatus";
import { AdjacentStopsIcon, AttachIcon } from "../../Shared/entityIcons";
import { EmptyListMessage } from "../../Shared/EmptyListMessage";

interface AdjacentSitesSectionProps {
  adjacentSites: AdjacentSite[];
  /** Saved links unlinked in the draft, listed as pending rows (W3). */
  removedLinks: AdjacentSite[];
  onRestoreLink: (link: AdjacentSite) => void;
  canEdit: boolean;
  onRemoveAdjacentSite: (stopPlaceId: string, adjacentRef: string) => void;
  onAddAdjacentSite: () => void;
  navigateTo: (id: string, name: string) => void;
}

export const AdjacentSitesSection: React.FC<AdjacentSitesSectionProps> = ({
  adjacentSites,
  removedLinks,
  onRestoreLink,
  canEdit,
  onRemoveAdjacentSite,
  onAddAdjacentSite,
  navigateTo,
}) => {
  const { formatMessage } = useIntl();
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <Divider />
      <CollapsibleSectionHeader
        icon={<AdjacentStopsIcon fontSize="small" color="action" />}
        title={formatMessage({ id: "connected_with_adjacent_stop_places" })}
        count={adjacentSites.length}
        expanded={expanded}
        onToggle={() => setExpanded((v) => !v)}
        action={{
          label: formatMessage({ id: "connect_adjacent_confirm" }),
          tooltip: formatMessage({ id: "connect_to_adjacent_stop" }),
          icon: <AttachIcon fontSize="small" />,
          onClick: onAddAdjacentSite,
          disabled: !canEdit,
        }}
      />

      <Collapse in={expanded}>
        <Divider />
        {adjacentSites.length === 0 && removedLinks.length === 0 && (
          <EmptyListMessage messageId="no_adjacent_stop_places" />
        )}
        {adjacentSites.map((site) => (
          <AdjacentSiteItem
            key={site.ref}
            site={site}
            onNavigate={navigateTo}
            onRemove={canEdit ? onRemoveAdjacentSite : undefined}
          />
        ))}
        {removedLinks.map((link) => (
          <PendingRemovalRow
            key={`removed-${link.id}-${link.ref}`}
            onRestore={canEdit ? () => onRestoreLink(link) : undefined}
          >
            <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
              {link.name}
            </Typography>
          </PendingRemovalRow>
        ))}
      </Collapse>
    </>
  );
};
