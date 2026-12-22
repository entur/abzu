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
  insertInOriginalOrder,
  isStillModified,
  type RemovedElementRef,
  restoreGroupMember,
  restoreRemovedElement,
} from "../reducers/restoreRemovedElement";

const original = {
  quays: [{ id: "Q1" }, { id: "Q2" }, { id: "Q3" }],
  parking: [{ id: "P1" }],
  keyValues: [
    { key: "imported-id", values: ["X:1"] },
    { key: "note", values: ["a"] },
  ],
  importedId: ["X:1"],
  alternativeNames: [{ name: { value: "A" } }, { name: { value: "B" } }],
  children: [
    { id: "C1", adjacentSites: [{ ref: "C2" }] },
    { id: "C2", adjacentSites: [{ ref: "C1" }] },
  ],
};

/* W3: Restore brings a staged removal back where it was. */
describe("restoreRemovedElement", () => {
  test("puts a quay back at its original place", () => {
    const current = { ...original, quays: [{ id: "Q1" }, { id: "Q3" }] };
    const restored = restoreRemovedElement(current, original, {
      kind: "quay",
      id: "Q2",
    });
    expect(restored.quays.map((quay: { id: string }) => quay.id)).toEqual([
      "Q1",
      "Q2",
      "Q3",
    ]);
    expect(isStillModified(restored, original)).toBe(false);
  });

  test("keeps other unsaved changes, so the stop stays modified", () => {
    const current = { ...original, name: "Edited", parking: [] };
    const restored = restoreRemovedElement(current, original, {
      kind: "parking",
      id: "P1",
    });
    expect(restored.parking).toEqual([{ id: "P1" }]);
    expect(restored.name).toBe("Edited");
    expect(isStillModified(restored, original)).toBe(true);
  });

  test("restores the imported ids with their key-value pair", () => {
    const current = {
      ...original,
      keyValues: [{ key: "note", values: ["a"] }],
      importedId: [],
    };
    const restored = restoreRemovedElement(current, original, {
      kind: "keyValue",
      key: "imported-id",
    });
    expect(restored.keyValues[0].key).toBe("imported-id");
    expect(restored.importedId).toEqual(["X:1"]);
  });

  test("restores an alternative name by its original position", () => {
    const current = {
      ...original,
      alternativeNames: [{ name: { value: "B" } }],
    };
    const restored = restoreRemovedElement(current, original, {
      kind: "alternativeName",
      originalIndex: 0,
    });
    expect(restored.alternativeNames).toEqual(original.alternativeNames);
  });

  test("restores both sides of an adjacent link", () => {
    const current = {
      ...original,
      children: [
        { id: "C1", adjacentSites: [] },
        { id: "C2", adjacentSites: [] },
      ],
    };
    const restored = restoreRemovedElement(current, original, {
      kind: "adjacentSite",
      childId: "C1",
      ref: "C2",
    });
    expect(restored.children).toEqual(original.children);
  });

  test("puts a child back at its original place", () => {
    const current = { ...original, children: [original.children[1]] };
    const restored = restoreRemovedElement(current, original, {
      kind: "child",
      id: "C1",
    });
    expect(restored.children).toEqual(original.children);
  });

  test("works on a draft that has lost the whole list", () => {
    const quay = restoreRemovedElement({}, original, {
      kind: "quay",
      id: "Q1",
    });
    const key = restoreRemovedElement({}, original, {
      kind: "keyValue",
      key: "note",
    });
    const name = restoreRemovedElement({}, original, {
      kind: "alternativeName",
      originalIndex: 1,
    });
    expect(quay.quays).toEqual([{ id: "Q1" }]);
    expect(key.keyValues).toEqual([{ key: "note", values: ["a"] }]);
    expect(key).not.toHaveProperty("importedId");
    expect(name.alternativeNames).toEqual([{ name: { value: "B" } }]);
  });

  test.each<RemovedElementRef>([
    { kind: "child", id: "NEW" },
    { kind: "parking", id: "NEW" },
    { kind: "keyValue", key: "unknown" },
    { kind: "keyValue", key: "note", quayId: "NEW" },
    { kind: "boardingPosition", quayId: "NEW", id: "B1" },
    { kind: "alternativeName", originalIndex: 9 },
    { kind: "adjacentSite", childId: "NEW", ref: "OTHER" },
  ])("ignores $kind that was never saved: %o", (ref) => {
    expect(restoreRemovedElement(original, original, ref)).toEqual(original);
    expect(restoreRemovedElement({ name: "New" }, {}, ref).name).toBe("New");
  });

  test("does not touch the draft it was given", () => {
    const current = { ...original, quays: [{ id: "Q1" }] };
    const before = structuredClone(current);
    restoreRemovedElement(current, original, { kind: "quay", id: "Q2" });
    expect(current).toEqual(before);
  });

  test("leaves the stop unchanged for an element the original doesn't have", () => {
    const restored = restoreRemovedElement(original, original, {
      kind: "quay",
      id: "NEW",
    });
    expect(restored).toEqual(original);
  });
});

/* What a quay holds goes back on that quay only. */
describe("restoreRemovedElement inside a quay", () => {
  const savedQuay = {
    id: "Q1",
    boardingPositions: [{ id: "B1" }, { id: "B2" }],
    keyValues: [{ key: "imported-id", values: ["X:9"] }],
    importedId: ["X:9"],
  };
  const saved = { quays: [savedQuay, { id: "Q2" }] };

  test("puts a boarding position back at its original place", () => {
    const current = {
      quays: [
        {
          ...savedQuay,
          publicCode: "edited",
          boardingPositions: [{ id: "B2" }],
        },
        { id: "Q2" },
      ],
    };
    const restored = restoreRemovedElement(current, saved, {
      kind: "boardingPosition",
      quayId: "Q1",
      id: "B1",
    });
    expect(restored.quays).toEqual([
      { ...savedQuay, publicCode: "edited" },
      { id: "Q2" },
    ]);
  });

  test("puts the quay's imported ids back with their key", () => {
    const current = {
      quays: [{ ...savedQuay, keyValues: [], importedId: [] }, { id: "Q2" }],
    };
    const restored = restoreRemovedElement(current, saved, {
      kind: "keyValue",
      key: "imported-id",
      quayId: "Q1",
    });
    expect(restored).toEqual(saved);
  });

  test("does not bring back a quay that is itself removed", () => {
    const restored = restoreRemovedElement({}, saved, {
      kind: "boardingPosition",
      quayId: "Q1",
      id: "B1",
    });
    expect(restored.quays).toEqual([]);
  });
});

describe("restoreGroupMember", () => {
  test("puts a member back in order", () => {
    const saved = { members: [{ id: "S1" }, { id: "S2" }] };
    const restored = restoreGroupMember(
      { members: [{ id: "S2" }] },
      saved,
      "S1",
    );
    expect(restored.members).toEqual(saved.members);
  });

  test("a group without members stays empty", () => {
    expect(restoreGroupMember({}, {}, "S1").members).toEqual([]);
  });
});

describe("insertInOriginalOrder", () => {
  test("does not add an item twice", () => {
    const list = [{ id: "A" }];
    expect(
      insertInOriginalOrder(list, list, { id: "A" }, (a, b) => a.id === b.id),
    ).toBe(list);
  });
});
