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

import { useComponentToggleContext } from "@entur/react-component-toggle";
import { useContext, useMemo } from "react";
import { ConfigContext } from "../../../../config/ConfigContext";
import { useAppSelector } from "../../../../store/hooks";
import { hasMaplibreTileLayer } from "../tile-sources/componentTileLayers";
import {
  ActiveTileLayers,
  AvailableTileLayers,
  resolveActiveTileLayers,
  selectAvailableTileLayers,
} from "../tile-sources/tileLayerSelection";

export interface TileLayers extends AvailableTileLayers, ActiveTileLayers {
  /**
   * The overlay names as stored, including ones not available in the modern
   * map, so toggling an overlay here doesn't switch those off in legacy.
   */
  activeOverlayNames: string[];
}

export const useTileLayers = (): TileLayers => {
  const { mapConfig } = useContext(ConfigContext);
  // Not the context's isEnabled: it throws when the deployment has no
  // featureFlags, since index.jsx passes config.featureFlags as it is
  const { flags } = useComponentToggleContext();
  const activeBaseLayerName = useAppSelector(
    (state) => (state.user as any).activeBaselayer as string | undefined,
  );
  const storedOverlayNames = useAppSelector(
    (state) => (state.user as any).activeOverlays as string[] | undefined,
  );

  return useMemo(() => {
    const isFeatureEnabled = (featureName: string): boolean =>
      flags?.[featureName] ?? false;
    const activeOverlayNames = storedOverlayNames ?? [];
    const available = selectAvailableTileLayers(
      mapConfig,
      isFeatureEnabled,
      hasMaplibreTileLayer,
    );
    const active = resolveActiveTileLayers(
      available,
      mapConfig?.defaultBaseLayer,
      activeBaseLayerName,
      activeOverlayNames,
    );
    return { ...available, ...active, activeOverlayNames };
  }, [mapConfig, flags, activeBaseLayerName, storedOverlayNames]);
};
