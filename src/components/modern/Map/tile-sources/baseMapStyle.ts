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

import type { LayerSpecification, StyleSpecification } from "maplibre-gl";

/**
 * Tile layers are drawn just below an invisible slot layer: the base layer
 * below the base slot, each overlay below its own slot. That keeps the base
 * layer at the bottom, the overlays above it in config order, and Abzu's own
 * layers (zones, edges, path links) on top, whatever order they load or are
 * switched on in.
 */
export const BASE_LAYER_SLOT_ID = "base-layer-slot";
const OVERLAY_SLOT_PREFIX = "overlay-slot:";

export const overlaySlotId = (overlayName: string): string =>
  OVERLAY_SLOT_PREFIX + overlayName;

const HIDDEN = { visibility: "none" } as const;

const hiddenSlot = (id: string): LayerSpecification => ({
  id,
  type: "background",
  layout: HIDDEN,
});

/**
 * The map style: only the slot layers. The tile layers are added to it as
 * React children (see MapTileLayers), so switching layer doesn't rebuild it.
 * The first configured overlay is drawn lowest, as in the legacy map.
 * Keep the returned object for the map's lifetime: a new one makes
 * react-map-gl call setStyle, which removes every source on the map.
 */
export const buildBaseMapStyle = (
  overlayNames: string[],
): StyleSpecification => ({
  version: 8,
  sources: {},
  layers: [
    hiddenSlot(BASE_LAYER_SLOT_ID),
    ...[...new Set(overlayNames)].map((name) =>
      hiddenSlot(overlaySlotId(name)),
    ),
  ],
});
