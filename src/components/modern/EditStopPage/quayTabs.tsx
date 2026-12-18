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

import AccessibleIcon from "@mui/icons-material/Accessible";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import NearMeIcon from "@mui/icons-material/NearMe";
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import React from "react";
import BusShelter from "../../../static/icons/facilities/BusShelter";
import {
  ACCESSIBILITY_TAB_KEYS,
  FACILITIES_TAB_KEYS,
  KEY_VALUES_TAB_KEYS,
} from "../Shared/ElementStatus";

const BUS_SHELTER_FONT_SIZE = "1.25rem";

export const QUAY_GENERAL_TAB = 0;
export const QUAY_BOARDING_POSITIONS_TAB = 3;

const BOARDING_POSITIONS_TAB_KEYS = ["boardingPositions"] as const;

export interface QuayTabDefinition {
  index: number;
  id: string;
  labelId: string;
  renderIcon: () => React.ReactElement;
  /** Quay keys this tab owns. Undefined means the General catch-all. */
  dirtyKeys?: readonly string[];
}

/** The quay panel's tabs; mirrors the legacy EditQuayAdditional structure. */
export const QUAY_TABS: readonly QuayTabDefinition[] = [
  {
    index: QUAY_GENERAL_TAB,
    id: "general",
    labelId: "general",
    renderIcon: () => <InfoOutlinedIcon fontSize="small" />,
  },
  {
    index: 1,
    id: "accessibility",
    labelId: "accessibility",
    renderIcon: () => <AccessibleIcon fontSize="small" />,
    dirtyKeys: ACCESSIBILITY_TAB_KEYS,
  },
  {
    index: 2,
    id: "facilities",
    labelId: "facilities",
    renderIcon: () => <BusShelter sx={{ fontSize: BUS_SHELTER_FONT_SIZE }} />,
    dirtyKeys: FACILITIES_TAB_KEYS,
  },
  {
    index: QUAY_BOARDING_POSITIONS_TAB,
    id: "boardingPositions",
    labelId: "boarding_positions_tab_label",
    renderIcon: () => <NearMeIcon fontSize="small" />,
    dirtyKeys: BOARDING_POSITIONS_TAB_KEYS,
  },
  {
    index: 4,
    id: "keyValues",
    labelId: "key_values_hint",
    renderIcon: () => <VpnKeyIcon fontSize="small" />,
    dirtyKeys: KEY_VALUES_TAB_KEYS,
  },
];

/** Every key a specific quay tab owns; the rest belongs to General. */
export const QUAY_CLAIMED_TAB_KEYS: readonly string[] = QUAY_TABS.flatMap(
  (tab) => tab.dirtyKeys ?? [],
);
