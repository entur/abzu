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

import type { StyleSpecification } from "maplibre-gl";

/**
 * Tile layers are drawn just below one of these two invisible layers. That
 * keeps the base layer at the bottom, the overlays above it, and Abzu's own
 * layers (zones, edges, path links) on top, whatever order they load in.
 */
export const BASE_LAYER_SLOT_ID = "base-layer-slot";
export const OVERLAY_SLOT_ID = "overlay-slot";

const HIDDEN = { visibility: "none" } as const;

/**
 * The map style never changes: the tile layers are added to it as React
 * children (see MapTileLayers), so switching layer doesn't rebuild the style.
 */
export const BASE_MAP_STYLE: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [
    { id: BASE_LAYER_SLOT_ID, type: "background", layout: HIDDEN },
    { id: OVERLAY_SLOT_ID, type: "background", layout: HIDDEN },
  ],
};
