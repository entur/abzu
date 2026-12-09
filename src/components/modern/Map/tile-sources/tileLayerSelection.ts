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

import { MapConfig, TileLayer } from "../../../../config/ConfigContext";
import { defaultOSMTileLayer } from "../../../../config/mapDefaults";

export interface AvailableTileLayers {
  baseLayers: TileLayer[];
  overlays: TileLayer[];
}

export interface ActiveTileLayers {
  activeBaseLayer: TileLayer;
  activeOverlays: TileLayer[];
  /** Drawn while a component base layer can't draw itself yet. */
  fallbackBaseLayer: TileLayer;
}

type NamePredicate = (name: string) => boolean;

/**
 * A plain URL layer is always available. A component layer is available only
 * when its feature flag is on in this deployment and the modern map has an
 * implementation for it in `src/ext/<componentName>/MaplibreLayer/`.
 */
const isAvailableWith =
  (isFeatureEnabled: NamePredicate, hasMaplibreTileLayer: NamePredicate) =>
  (layer: TileLayer): boolean => {
    if (!layer.component) return true;
    if (!layer.componentName) return false;
    return (
      isFeatureEnabled(layer.componentName) &&
      hasMaplibreTileLayer(layer.componentName)
    );
  };

export const selectAvailableTileLayers = (
  mapConfig: MapConfig | undefined,
  isFeatureEnabled: NamePredicate,
  hasMaplibreTileLayer: NamePredicate,
): AvailableTileLayers => {
  const isAvailable = isAvailableWith(isFeatureEnabled, hasMaplibreTileLayer);
  const baseLayers = (mapConfig?.baseLayers ?? []).filter(isAvailable);
  return {
    baseLayers: baseLayers.length > 0 ? baseLayers : [defaultOSMTileLayer],
    overlays: (mapConfig?.overlays ?? []).filter(isAvailable),
  };
};

const isUrlLayer = (layer: TileLayer): boolean =>
  !layer.component && !!layer.url;

/**
 * The chosen base layer, falling back to the configured default and then to
 * the first available one; the chosen overlays that are available here; and
 * the plain base layer to show while a component base layer isn't ready.
 */
export const resolveActiveTileLayers = (
  { baseLayers, overlays }: AvailableTileLayers,
  defaultBaseLayerName: string | undefined,
  activeBaseLayerName: string | undefined,
  activeOverlayNames: string[],
): ActiveTileLayers => {
  const findBaseLayer = (name: string | undefined) =>
    baseLayers.find((layer) => layer.name === name);
  return {
    activeBaseLayer:
      findBaseLayer(activeBaseLayerName) ??
      findBaseLayer(defaultBaseLayerName) ??
      baseLayers[0],
    activeOverlays: overlays.filter((overlay) =>
      activeOverlayNames.includes(overlay.name),
    ),
    fallbackBaseLayer:
      baseLayers.find(
        (layer) => isUrlLayer(layer) && layer.name === defaultBaseLayerName,
      ) ??
      baseLayers.find(isUrlLayer) ??
      defaultOSMTileLayer,
  };
};
