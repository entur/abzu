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

import { useTileLayers } from "../hooks/useTileLayers";
import { BASE_LAYER_SLOT_ID, overlaySlotId } from "./baseMapStyle";
import { ConfiguredTileLayer } from "./ConfiguredTileLayer";
import { RasterTileLayer } from "./RasterTileLayer";
import { rasterSourceFromTileLayer } from "./rasterSourceFromTileLayer";

// Prefixed so a layer configured both as base layer and overlay gets two ids
const BASE_LAYER_ID_PREFIX = "base-layer:";
const OVERLAY_ID_PREFIX = "overlay:";
const FALLBACK_ID_PREFIX = "fallback-base-layer:";

/** The chosen base layer and overlays, drawn under Abzu's own map layers. */
export const MapTileLayers = () => {
  const { activeBaseLayer, activeOverlays, fallbackBaseLayer } =
    useTileLayers();
  const baseLayerId = BASE_LAYER_ID_PREFIX + activeBaseLayer.name;
  const baseLayerFallback = (
    <RasterTileLayer
      layerId={FALLBACK_ID_PREFIX + fallbackBaseLayer.name}
      beforeId={BASE_LAYER_SLOT_ID}
      source={rasterSourceFromTileLayer(fallbackBaseLayer)}
    />
  );

  return (
    <>
      <ConfiguredTileLayer
        key={baseLayerId}
        layer={activeBaseLayer}
        layerId={baseLayerId}
        beforeId={BASE_LAYER_SLOT_ID}
        fallback={baseLayerFallback}
      />
      {activeOverlays.map((overlay) => {
        const overlayId = OVERLAY_ID_PREFIX + overlay.name;
        return (
          <ConfiguredTileLayer
            key={overlayId}
            layer={overlay}
            layerId={overlayId}
            beforeId={overlaySlotId(overlay.name)}
            fallback={null}
          />
        );
      })}
    </>
  );
};
