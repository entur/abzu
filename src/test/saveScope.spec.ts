import { describe, expect, test } from "vitest";
import {
  hasParkingChanges,
  needsStopPlaceSave,
} from "../components/modern/EditStopPage/utils/saveScope";

const STOP = {
  id: "NSR:StopPlace:1",
  name: "Stop",
  parking: [{ id: "p1", name: "A" }],
};

describe("needsStopPlaceSave", () => {
  test("is false when only a parking changed", () => {
    const edited = { ...STOP, parking: [{ id: "p1", name: "B" }] };

    expect(hasParkingChanges(edited, STOP)).toBe(true);
    expect(needsStopPlaceSave(edited, STOP)).toBe(false);
  });

  test("is true when a stop field changed", () => {
    expect(needsStopPlaceSave({ ...STOP, name: "Other" }, STOP)).toBe(true);
  });

  test("is true when a stop field and a parking changed", () => {
    const edited = { ...STOP, name: "Other", parking: [] };

    expect(needsStopPlaceSave(edited, STOP)).toBe(true);
  });

  test("is true for a new stop and for an expired stop", () => {
    expect(needsStopPlaceSave({ name: "New", parking: [] }, null)).toBe(true);
    expect(needsStopPlaceSave({ ...STOP, hasExpired: true }, STOP)).toBe(true);
  });
});
