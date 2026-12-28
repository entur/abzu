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

/** Tiamat's answer for one saved parking. */
export interface ParkingPermissionFlags {
  canEdit?: boolean | null;
  canDelete?: boolean | null;
}

interface ParkingWithPermissions {
  id?: string;
  permissions?: ParkingPermissionFlags | null;
}

interface StopForParking {
  permanentlyTerminated?: boolean;
  isParent?: boolean;
}

/**
 * Whether a new parking may be added to the open stop.
 *
 * Tiamat has no permission for "add a parking to this stop", and a parking
 * is authorized by its own point, not by its stop. Abzu therefore offers the
 * add for every open, live child stop. The placement check refuses a point
 * outside the user's area, and Tiamat refuses the save without the right.
 */
export const canAddParking = (
  stop: StopForParking | null | undefined,
  isViewingOlderVersion: boolean,
): boolean => {
  if (!stop || isViewingOlderVersion) return false;
  return !stop.permanentlyTerminated && !stop.isParent;
};

/**
 * Whether one parking can be edited. A saved parking follows its own flag,
 * and falls back to the stop place flag when Tiamat sent none. A parking that
 * is not saved yet follows whether a parking can be added.
 */
export const canEditParking = (
  parking: ParkingWithPermissions,
  canEditStop: boolean,
  canAdd: boolean,
): boolean => {
  if (!canEditStop && !canAdd) return false;
  if (!parking.id) return true;
  return parking.permissions?.canEdit ?? canEditStop;
};

/** Whether one parking can be deleted. Same fallbacks as `canEditParking`. */
export const canDeleteParking = (
  parking: ParkingWithPermissions,
  canEditStop: boolean,
  canAdd: boolean,
): boolean => {
  if (!canEditStop && !canAdd) return false;
  if (!parking.id) return true;
  return parking.permissions?.canDelete ?? canEditStop;
};
