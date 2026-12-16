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

/** MapLibre's world is 512 px wide at zoom 0. */
const TILE_SIZE = 512;
const DEGREES_PER_RADIAN = 180 / Math.PI;

export interface LatLng {
  lat: number;
  lng: number;
}

/** The shape of MapLibre's LngLatBounds that the neighbour query reads. */
export interface MapArea {
  getSouthWest: () => LatLng;
  getNorthEast: () => LatLng;
}

export interface ViewportSize {
  width: number;
  height: number;
}

const toWorldX = (lng: number, worldSize: number) =>
  ((lng + 180) / 360) * worldSize;

const toWorldY = (lat: number, worldSize: number) => {
  const sinLat = Math.sin(lat / DEGREES_PER_RADIAN);
  const mercator = Math.log((1 + sinLat) / (1 - sinLat)) / 2;
  return (0.5 - mercator / (2 * Math.PI)) * worldSize;
};

const toLng = (x: number, worldSize: number) => (x / worldSize) * 360 - 180;

const toLat = (y: number, worldSize: number) =>
  Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / worldSize))) *
  DEGREES_PER_RADIAN;

const areaOf = (southWest: LatLng, northEast: LatLng): MapArea => ({
  getSouthWest: () => southWest,
  getNorthEast: () => northEast,
});

/**
 * The area a map of `size` shows when centred on `center` at `zoom` (north
 * up, no pitch), grown by `margin` (0.1 = 10 % more on each side). Lets the
 * neighbour query start before a fly-to has landed (S-21).
 */
export const mapAreaAtCamera = (
  center: LatLng,
  zoom: number,
  size: ViewportSize,
  margin = 0,
): MapArea => {
  const worldSize = TILE_SIZE * 2 ** zoom;
  const centerX = toWorldX(center.lng, worldSize);
  const centerY = toWorldY(center.lat, worldSize);
  const halfWidth = (size.width / 2) * (1 + 2 * margin);
  const halfHeight = (size.height / 2) * (1 + 2 * margin);

  return areaOf(
    {
      lat: toLat(centerY + halfHeight, worldSize),
      lng: toLng(centerX - halfWidth, worldSize),
    },
    {
      lat: toLat(centerY - halfHeight, worldSize),
      lng: toLng(centerX + halfWidth, worldSize),
    },
  );
};

/** True when `inner` lies entirely inside `outer`. */
export const mapAreaCovers = (outer: MapArea, inner: MapArea): boolean => {
  const outerSouthWest = outer.getSouthWest();
  const outerNorthEast = outer.getNorthEast();
  const innerSouthWest = inner.getSouthWest();
  const innerNorthEast = inner.getNorthEast();
  return (
    innerSouthWest.lat >= outerSouthWest.lat &&
    innerSouthWest.lng >= outerSouthWest.lng &&
    innerNorthEast.lat <= outerNorthEast.lat &&
    innerNorthEast.lng <= outerNorthEast.lng
  );
};
