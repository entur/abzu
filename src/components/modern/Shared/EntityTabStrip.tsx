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

import { Tab, Tabs, Tooltip } from "@mui/material";
import React from "react";
import { useIntl } from "react-intl";
import { DirtyBadge } from "./ElementStatus";

const TAB_MIN_HEIGHT = 40;

export interface EntityTabDefinition {
  /** Tab index — also what a collapsed shortcut targets. */
  index: number;
  id: string;
  labelId: string;
  renderIcon: () => React.ReactElement;
  /** Whether this tab currently holds unsaved changes. */
  dirty?: boolean;
}

interface EntityTabStripProps {
  tabs: readonly EntityTabDefinition[];
  activeTab: number;
  onTabChange: (tabIndex: number) => void;
}

/**
 * The icon tab strip of the editors with more than one tab — the stop place
 * and the quay panel. Each icon carries the dirty dot of its tab.
 *
 * Rendered in both the expanded panel and the collapsed bar so the two are the
 * same layout. An editor with one tab's worth of content (multimodal stop
 * place, group) shows no strip: a lone tab offers no choice.
 */
export const EntityTabStrip = ({
  tabs,
  activeTab,
  onTabChange,
}: EntityTabStripProps) => {
  const { formatMessage } = useIntl();

  return (
    <Tabs
      value={activeTab}
      onChange={(_, value) => onTabChange(value)}
      variant="fullWidth"
      sx={{
        minHeight: TAB_MIN_HEIGHT,
        "& .MuiTab-root": { minHeight: TAB_MIN_HEIGHT, py: 0 },
      }}
    >
      {tabs.map((tab) => (
        <Tooltip
          key={tab.id}
          title={formatMessage({ id: tab.labelId })}
          placement="bottom"
        >
          <Tab
            icon={
              <DirtyBadge dirty={Boolean(tab.dirty)}>
                {tab.renderIcon()}
              </DirtyBadge>
            }
            value={tab.index}
            /* Tabs' onChange fires only when the value changes, so clicking
               the already-selected tab would do nothing — including when the
               panel is collapsed and that click is meant to reopen it. */
            onClick={() => {
              if (tab.index === activeTab) {
                onTabChange(tab.index);
              }
            }}
          />
        </Tooltip>
      ))}
    </Tabs>
  );
};
