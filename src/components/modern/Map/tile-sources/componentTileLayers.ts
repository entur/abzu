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

import { ComponentType, LazyExoticComponent, lazy } from "react";
import { MaplibreTileLayerProps } from "./tileLayerContract";

type TileLayerComponent = ComponentType<MaplibreTileLayerProps>;
type LazyTileLayerComponent = LazyExoticComponent<TileLayerComponent>;

// Every deployment-specific tile layer the modern map can draw. Vite builds
// each into its own chunk, downloaded only when that layer is first shown,
// so a deployment never loads another deployment's layer code.
const TILE_LAYER_MODULES = import.meta.glob<{ default: TileLayerComponent }>(
  "/src/ext/*/MaplibreLayer/index.ts",
);

const COMPONENT_NAME_IN_PATH =
  /^\/src\/ext\/([^/]+)\/MaplibreLayer\/index\.ts$/;

const lazyTileLayers = new Map<string, LazyTileLayerComponent>();
Object.entries(TILE_LAYER_MODULES).forEach(([path, loadModule]) => {
  const componentName = COMPONENT_NAME_IN_PATH.exec(path)?.[1];
  if (componentName) lazyTileLayers.set(componentName, lazy(loadModule));
});

/** Whether `src/ext/<componentName>/MaplibreLayer/` exists. */
export const hasMaplibreTileLayer = (componentName: string): boolean =>
  lazyTileLayers.has(componentName);

export const getMaplibreTileLayer = (
  componentName: string,
): LazyTileLayerComponent | undefined => lazyTileLayers.get(componentName);
