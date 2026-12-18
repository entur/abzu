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

  test("leaves the stop unchanged for an element the original doesn't have", () => {
    const restored = restoreRemovedElement(original, original, {
      kind: "quay",
      id: "NEW",
    });
    expect(restored).toEqual(original);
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
});

describe("insertInOriginalOrder", () => {
  test("does not add an item twice", () => {
    const list = [{ id: "A" }];
    expect(
      insertInOriginalOrder(list, list, { id: "A" }, (a, b) => a.id === b.id),
    ).toBe(list);
  });
});
