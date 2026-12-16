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
import { useContext, useMemo } from "react";
import { ConfigContext } from "../../../../config/ConfigContext";
import { buildBaseMapStyle } from "../tile-sources/baseMapStyle";

/** The map style for this deployment's overlays, built once per config. */
export const useBaseMapStyle = (): StyleSpecification => {
  const { mapConfig } = useContext(ConfigContext);
  const overlays = mapConfig?.overlays;
  return useMemo(
    () => buildBaseMapStyle((overlays ?? []).map((overlay) => overlay.name)),
    [overlays],
  );
};
