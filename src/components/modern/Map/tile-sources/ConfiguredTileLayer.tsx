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

import { Suspense } from "react";
import { getMaplibreTileLayer } from "./componentTileLayers";
import { RasterTileLayer } from "./RasterTileLayer";
import { rasterSourceFromTileLayer } from "./rasterSourceFromTileLayer";
import { MaplibreTileLayerProps } from "./tileLayerContract";

/**
 * Draws one configured layer: a plain URL layer directly, a component layer
 * through its deployment's implementation in src/ext/. Shows `fallback`
 * while that code downloads, and for a plain layer configured without a
 * URL. Only layers that useTileLayers reported as available reach here, so
 * the flag is already on.
 */
export const ConfiguredTileLayer = ({
  layer,
  layerId,
  beforeId,
  fallback,
}: MaplibreTileLayerProps) => {
  if (!layer.component) {
    if (!layer.url) return fallback;
    return (
      <RasterTileLayer
        layerId={layerId}
        beforeId={beforeId}
        source={rasterSourceFromTileLayer(layer)}
      />
    );
  }

  const ComponentTileLayer = layer.componentName
    ? getMaplibreTileLayer(layer.componentName)
    : undefined;
  if (!ComponentTileLayer) return fallback;

  return (
    <Suspense fallback={fallback}>
      <ComponentTileLayer
        layer={layer}
        layerId={layerId}
        beforeId={beforeId}
        fallback={fallback}
      />
    </Suspense>
  );
};
