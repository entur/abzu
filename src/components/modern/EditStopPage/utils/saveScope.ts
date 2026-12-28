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

interface SavedScopeStop {
  id?: string;
  hasExpired?: boolean;
  parking?: unknown[];
  [field: string]: unknown;
}

const withoutParking = (stop: SavedScopeStop | null | undefined): string => {
  const copy = { ...stop };
  delete copy.parking;
  return JSON.stringify(copy);
};

/** True when something other than the parking list differs from the saved stop. */
export const hasStopFieldChanges = (
  stopPlace: SavedScopeStop,
  originalStopPlace: SavedScopeStop | null | undefined,
): boolean => withoutParking(stopPlace) !== withoutParking(originalStopPlace);

/** True when the parking list differs from the saved stop. */
export const hasParkingChanges = (
  stopPlace: SavedScopeStop,
  originalStopPlace: SavedScopeStop | null | undefined,
): boolean =>
  JSON.stringify(stopPlace.parking ?? []) !==
  JSON.stringify(originalStopPlace?.parking ?? []);

/**
 * Whether Save must send the stop place mutation. A new stop always does. So
 * does an expired stop, because saving it reactivates it. Otherwise it is
 * needed only when a field or a quay changed: a parking-only change needs no
 * stop place right, and no stop place version.
 */
export const needsStopPlaceSave = (
  stopPlace: SavedScopeStop,
  originalStopPlace: SavedScopeStop | null | undefined,
): boolean =>
  !stopPlace.id ||
  !!stopPlace.hasExpired ||
  hasStopFieldChanges(stopPlace, originalStopPlace);
