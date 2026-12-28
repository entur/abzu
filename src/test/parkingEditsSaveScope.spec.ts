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
  hasParkingChanges,
  hasStopFieldChanges,
  needsStopPlaceSave,
} from "../components/modern/EditStopPage/utils/saveScope";
import formatHelpers from "../modelUtils/mapToClient";

/* needsStopPlaceSave compares the stop without its parking key, so every
   parking edit must leave all other keys of the stop untouched. */
const stop = {
  id: "NSR:StopPlace:1",
  name: "Stop",
  location: [60.1, 24.9],
  quays: [{ id: "NSR:Quay:1", location: [60.1, 24.9] }],
  parking: [
    {
      id: "NSR:Parking:1",
      name: "Old",
      location: [60.1, 24.9],
      capacityEntries: [{ numberOfSpaces: 1 }],
      availabilityConditions: [],
      placeEquipments: {},
    },
  ],
};

type Edit = [string, (current: typeof stop) => unknown];

const edits: Edit[] = [
  [
    "add park and ride",
    (c) =>
      formatHelpers.updateCurrentWithNewElement(c, {
        type: "parkAndRide",
        position: [60.2, 24.8],
      }),
  ],
  [
    "add bike parking",
    (c) =>
      formatHelpers.updateCurrentWithNewElement(c, {
        type: "bikeParking",
        position: [60.2, 24.8],
      }),
  ],
  [
    "remove parking",
    (c) =>
      formatHelpers.updateCurrentWithoutElement(c, {
        type: "parking",
        index: 0,
      }),
  ],
  [
    "move parking",
    (c) =>
      formatHelpers.updateCurrentWithElementPositionChange(c, {
        type: "parking",
        markerIndex: 0,
        position: [60.3, 24.7],
      }),
  ],
  [
    "rename parking",
    (c) => formatHelpers.changeParkingName(c, { index: 0, name: "New" }),
  ],
  [
    "change organisation",
    (c) =>
      formatHelpers.changeParkingOrganisationRef(c, {
        index: 0,
        organisationRef: "X",
      }),
  ],
  [
    "change capacity entry",
    (c) =>
      formatHelpers.changeParkingCapacityEntry(c, {
        index: 0,
        entryIndex: 0,
        field: "numberOfSpaces",
        value: 5,
      }),
  ],
  [
    "add cycle storage",
    (c) => formatHelpers.addParkingCycleStorage(c, { index: 0 }),
  ],
  [
    "add availability condition",
    (c) => formatHelpers.addParkingAvailabilityCondition(c, { index: 0 }),
  ],
  [
    "change total capacity",
    (c) =>
      formatHelpers.changeParkingTotalCapacity(c, {
        index: 0,
        totalCapacity: 9,
      }),
  ],
];

describe("parking edits and the stop place save scope", () => {
  test.each(edits)("%s leaves every other stop key unchanged", (_, edit) => {
    const edited = edit(stop) as typeof stop;
    expect(hasParkingChanges(edited, stop)).toBe(true);
    expect(hasStopFieldChanges(edited, stop)).toBe(false);
    expect(needsStopPlaceSave(edited, stop)).toBe(false);
  });
});
