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

import { Box } from "@mui/material";
import React, { createContext, useContext, useState } from "react";
import { useAddElementAvailability } from "./hooks/useAddElementAvailability";
import { FAB_SIZE } from "./utils/addElementFabSx";
import { FAB_GAP } from "./utils/fabPosition";

const HINT_TOP = 20;
const HINT_Z_INDEX = 10;

const MapModeHintHostContext = createContext<HTMLElement | null>(null);

/** The element a map-mode hint is drawn into, or null outside the map. */
export const useMapModeHintHost = (): HTMLElement | null =>
  useContext(MapModeHintHostContext);

/**
 * The place every map-mode hint is drawn (W4): docked next to the map's +,
 * whichever component owns the mode (placement, merging a quay, bearing).
 * The bearing editor lives inside a marker, whose transform would break a
 * positioned hint, so hints are portalled here instead.
 */
export const MapModeHintHost = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const { fabLeft } = useAddElementAvailability();

  return (
    <MapModeHintHostContext.Provider value={host}>
      <Box
        ref={setHost}
        sx={{
          position: "absolute",
          top: HINT_TOP,
          left: fabLeft + FAB_SIZE + FAB_GAP,
          transition: "left 0.3s ease-in-out",
          zIndex: HINT_Z_INDEX,
          pointerEvents: "none",
        }}
      />
      {children}
    </MapModeHintHostContext.Provider>
  );
};
