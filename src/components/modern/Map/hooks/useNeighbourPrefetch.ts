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

import { RefObject, useCallback, useRef } from "react";
import type { MapRef } from "react-map-gl/maplibre";
import { getNeighbourStops } from "../../../../actions/TiamatActions.modern";
import { useAppDispatch } from "../../../../store/hooks";
import {
  MapArea,
  mapAreaAtCamera,
  mapAreaCovers,
} from "../utils/mapAreaAtCamera";

/** Fetch a little more than the landing view, so rounding never leaves a gap. */
const PREFETCH_MARGIN = 0.1;

export interface NeighbourQueryState {
  currentStopId: string | undefined;
  showExpiredStops: boolean;
}

export interface NeighbourPrefetch {
  /** Starts the neighbour query for where the map is about to land. */
  prefetchAround: (lat: number, lng: number, zoom: number) => void;
  /**
   * For the first move end after a prefetch: true when that prefetch already
   * covers `view`, so the move end needn't query again. Clears the prefetch.
   */
  takeIsCoveredByPrefetch: (view: MapArea) => boolean;
}

/**
 * Opening a stop flies the map to it; waiting for the fly (800 ms) and the
 * move-end debounce (500 ms) delayed its neighbours by about 1.3 s (S-21).
 * The query now starts with the fly, for the area the map will land on.
 */
export const useNeighbourPrefetch = (
  mapRef: RefObject<MapRef | null>,
  queryStateRef: RefObject<NeighbourQueryState>,
): NeighbourPrefetch => {
  const dispatch = useAppDispatch();
  const prefetchedAreaRef = useRef<MapArea | null>(null);

  const prefetchAround = useCallback(
    (lat: number, lng: number, zoom: number) => {
      const container = mapRef.current?.getMap().getContainer();
      if (!container) return;
      const area = mapAreaAtCamera(
        { lat, lng },
        zoom,
        { width: container.clientWidth, height: container.clientHeight },
        PREFETCH_MARGIN,
      );
      const pending = prefetchedAreaRef.current;
      if (pending && mapAreaCovers(pending, area)) return;

      prefetchedAreaRef.current = area;
      const { currentStopId, showExpiredStops } = queryStateRef.current;
      void dispatch(getNeighbourStops(currentStopId, area, showExpiredStops));
    },
    [dispatch, mapRef, queryStateRef],
  );

  const takeIsCoveredByPrefetch = useCallback((view: MapArea) => {
    const prefetched = prefetchedAreaRef.current;
    prefetchedAreaRef.current = null;
    return !!prefetched && mapAreaCovers(prefetched, view);
  }, []);

  return { prefetchAround, takeIsCoveredByPrefetch };
};
