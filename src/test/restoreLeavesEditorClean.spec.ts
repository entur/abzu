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
import * as types from "../actions/Types";
import legacyGroupReducer from "../reducers/groupOfStopPlacesReducer";
import legacyStopPlaceReducer from "../reducers/stopPlaceReducer";

/* The reducers are legacy JS; their inferred state type is the initial one. */
type LegacyReducer = (
  state: any,
  action: { type: string; payload?: unknown },
) => any;
const stopPlaceReducer = legacyStopPlaceReducer as LegacyReducer;
const groupOfStopPlacesReducer = legacyGroupReducer as LegacyReducer;

const savedStop = {
  id: "NSR:StopPlace:1",
  name: "Sjøstrand skole",
  quays: [
    { id: "NSR:Quay:1", publicCode: "1" },
    { id: "NSR:Quay:2", publicCode: "2" },
  ],
  parking: [],
};

/* W3: Discard and the dirty dots agree after a Restore — restoring the only
   change leaves nothing unsaved. */
describe("Restore of the only change", () => {
  test("leaves the stop place unmodified", () => {
    const loaded = {
      ...(stopPlaceReducer(undefined, { type: "@@INIT" }) as object),
      current: savedStop,
      originalCurrent: JSON.parse(JSON.stringify(savedStop)),
      stopHasBeenModified: false,
    };
    const removed = stopPlaceReducer(loaded, {
      type: types.REMOVED_ELEMENT_BY_TYPE,
      payload: { index: 0, type: "quay" },
    });
    expect(removed.stopHasBeenModified).toBe(true);

    const restored = stopPlaceReducer(removed, {
      type: types.RESTORED_REMOVED_ELEMENT,
      payload: { kind: "quay", id: "NSR:Quay:1" },
    });

    expect(restored.current).toEqual(savedStop);
    expect(restored.stopHasBeenModified).toBe(false);
  });

  test("leaves the group unmodified", () => {
    const savedGroup = {
      id: "NSR:GroupOfStopPlaces:1",
      name: "Group",
      members: [{ id: "NSR:StopPlace:1" }, { id: "NSR:StopPlace:2" }],
    };
    const removed = {
      ...(groupOfStopPlacesReducer(undefined, { type: "@@INIT" }) as object),
      current: { ...savedGroup, members: [savedGroup.members[1]] },
      original: savedGroup,
      isModified: true,
    };

    const restored = groupOfStopPlacesReducer(removed, {
      type: types.RESTORED_GROUP_MEMBER,
      payload: "NSR:StopPlace:1",
    });

    expect(restored.current).toEqual(savedGroup);
    expect(restored.isModified).toBe(false);
  });
});
