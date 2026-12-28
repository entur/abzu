import { describe, expect, test } from "vitest";
import {
  canAddParking,
  canDeleteParking,
  canEditParking,
} from "../components/modern/Shared/parkingPermissions";

const SAVED = { id: "NSR:Parking:1" };

describe("canAddParking", () => {
  test("is true for an open child stop, whatever the stop right", () => {
    expect(canAddParking({}, false)).toBe(true);
  });

  test("is false for an older version, a terminated stop, a parent or no stop", () => {
    expect(canAddParking({}, true)).toBe(false);
    expect(canAddParking({ permanentlyTerminated: true }, false)).toBe(false);
    expect(canAddParking({ isParent: true }, false)).toBe(false);
    expect(canAddParking(null, false)).toBe(false);
  });
});

describe("per parking rights", () => {
  test("a parking follows its own flag, not the stop flag", () => {
    const parking = {
      ...SAVED,
      permissions: { canEdit: true, canDelete: false },
    };

    expect(canEditParking(parking, false, true)).toBe(true);
    expect(canDeleteParking(parking, false, true)).toBe(false);
  });

  test("a parking without the right stays read-only on an editable stop", () => {
    const parking = {
      ...SAVED,
      permissions: { canEdit: false, canDelete: false },
    };

    expect(canEditParking(parking, true, true)).toBe(false);
    expect(canDeleteParking(parking, true, true)).toBe(false);
  });

  test("a parking without flags follows the stop right", () => {
    expect(canEditParking(SAVED, true, true)).toBe(true);
    expect(canEditParking(SAVED, false, true)).toBe(false);
    expect(canDeleteParking(SAVED, false, true)).toBe(false);
  });

  test("nothing is editable when the stop is read-only and no parking can be added", () => {
    const parking = {
      ...SAVED,
      permissions: { canEdit: true, canDelete: true },
    };

    expect(canEditParking(parking, false, false)).toBe(false);
    expect(canDeleteParking(parking, false, false)).toBe(false);
  });

  test("a parking that is not saved yet follows whether one can be added", () => {
    expect(canEditParking({}, false, true)).toBe(true);
    expect(canDeleteParking({}, false, true)).toBe(true);
  });
});
