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

import { describe, expect, test } from "vitest";
import {
  mapAreaAtCamera,
  mapAreaCovers,
} from "../components/modern/Map/utils/mapAreaAtCamera";

const WEB_MERCATOR_MAX_LAT = 85.0511;
const OSLO = { lat: 59.91, lng: 10.75 };
const VIEWPORT = { width: 1440, height: 900 };
const LANDING_ZOOM = 17;

describe("mapAreaAtCamera (S-21)", () => {
  test("a 512 px map at zoom 0 shows the whole Web Mercator world", () => {
    const area = mapAreaAtCamera({ lat: 0, lng: 0 }, 0, {
      width: 512,
      height: 512,
    });
    expect(area.getSouthWest().lng).toBeCloseTo(-180, 6);
    expect(area.getNorthEast().lng).toBeCloseTo(180, 6);
    expect(area.getSouthWest().lat).toBeCloseTo(-WEB_MERCATOR_MAX_LAT, 3);
    expect(area.getNorthEast().lat).toBeCloseTo(WEB_MERCATOR_MAX_LAT, 3);
  });

  test("the width in degrees follows the zoom, centred on the stop", () => {
    const area = mapAreaAtCamera(OSLO, LANDING_ZOOM, VIEWPORT);
    const expectedSpan = (VIEWPORT.width * 360) / (512 * 2 ** LANDING_ZOOM);
    const southWest = area.getSouthWest();
    const northEast = area.getNorthEast();
    expect(northEast.lng - southWest.lng).toBeCloseTo(expectedSpan, 9);
    expect((northEast.lng + southWest.lng) / 2).toBeCloseTo(OSLO.lng, 9);
    expect(southWest.lat).toBeLessThan(OSLO.lat);
    expect(northEast.lat).toBeGreaterThan(OSLO.lat);
  });

  test("a margin grows the area so the exact view fits inside it", () => {
    const view = mapAreaAtCamera(OSLO, LANDING_ZOOM, VIEWPORT);
    const withMargin = mapAreaAtCamera(OSLO, LANDING_ZOOM, VIEWPORT, 0.1);
    expect(mapAreaCovers(withMargin, view)).toBe(true);
    expect(mapAreaCovers(view, withMargin)).toBe(false);
  });

  test("a view panned outside the prefetched area is not covered", () => {
    const prefetched = mapAreaAtCamera(OSLO, LANDING_ZOOM, VIEWPORT, 0.1);
    const panned = mapAreaAtCamera(
      { lat: OSLO.lat, lng: OSLO.lng + 0.01 },
      LANDING_ZOOM,
      VIEWPORT,
    );
    expect(mapAreaCovers(prefetched, panned)).toBe(false);
  });
});
