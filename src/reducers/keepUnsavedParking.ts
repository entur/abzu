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

type Item = Record<string, any>;
type StopPlaceState = Record<string, any>;

export interface ParkingRef {
  id?: string | null;
}

interface UnsavedParking {
  /** The draft's parking, still to be saved. */
  parking: ParkingRef[] | undefined;
  /** The parking the editor loaded, before the user's changes. */
  savedParking: ParkingRef[] | undefined;
}

/** Saved parking that the draft removed is gone: deletes run before the stop. */
const withoutDeletedParking = ({
  parking,
  savedParking,
}: UnsavedParking): ParkingRef[] => {
  const keptIds = new Set((parking ?? []).map(({ id }) => id));
  return (savedParking ?? []).filter(({ id }) => keptIds.has(id));
};

/**
 * After a save that stored the stop but not its parking. The stop's answer
 * holds no parking, so the state it left would drop the user's; put it back
 * and leave the editor modified.
 */
export const keepUnsavedParking = (
  state: StopPlaceState,
  unsaved: UnsavedParking,
): StopPlaceState => ({
  ...state,
  current: { ...state.current, parking: unsaved.parking },
  originalCurrent: {
    ...state.originalCurrent,
    parking: withoutDeletedParking(unsaved),
  },
  stopHasBeenModified: true,
});

const withoutParking = (stop: Item | null | undefined): string =>
  JSON.stringify({ ...stop, parking: null });

/** True when the stop itself has no unsaved changes, only (maybe) its parking. */
export const differsOnlyInParking = (
  current: Item | null | undefined,
  original: Item | null | undefined,
): boolean => withoutParking(current) === withoutParking(original);
