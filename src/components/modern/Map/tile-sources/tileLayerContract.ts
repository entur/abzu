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

import type { ReactNode } from "react";
import { TileLayer } from "../../../../config/ConfigContext";

/**
 * The props the modern map passes to a deployment's own tile layer, the
 * default export of `src/ext/<componentName>/MaplibreLayer/index.ts`.
 * See "Map layers in the modern UI" in src/ext/README.md.
 */
export interface MaplibreTileLayerProps {
  /** The layer's entry from `mapConfig.baseLayers` or `mapConfig.overlays`. */
  layer: TileLayer;
  /** A unique id to give the MapLibre source and layer. */
  layerId: string;
  /** Draw the layer just below this one, to keep the stacking order. */
  beforeId: string;
  /**
   * Render this instead while the layer can't be drawn yet, e.g. while a
   * token loads or the user isn't logged in, so the map isn't left blank.
   * For a base layer it is the deployment's default plain base layer; for an
   * overlay it is nothing.
   */
  fallback: ReactNode;
}
