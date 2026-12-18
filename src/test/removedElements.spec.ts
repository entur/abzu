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
import { findRemovedAltNames } from "../components/modern/Dialogs/AltNamesDialog/removedAltNames";
import { findRemovedAdjacentLinks } from "../components/modern/EditParentStopPlace/utils/adjacentLinks";
import {
  findRemovedElements,
  isSameId,
} from "../components/modern/Shared/ElementStatus";

/* W3: pending rows are the saved elements the draft no longer has. */
describe("findRemovedElements", () => {
  test("lists saved elements missing from the draft, with their saved place", () => {
    const removed = findRemovedElements(
      [{ id: "b" }, { id: undefined }],
      [{ id: "a" }, { id: "b" }, { id: "c" }],
      isSameId,
    );
    expect(removed).toEqual([
      { element: { id: "a" }, originalIndex: 0 },
      { element: { id: "c" }, originalIndex: 2 },
    ]);
  });

  test("nothing is removed without a saved list", () => {
    expect(findRemovedElements([{ id: "a" }], undefined, isSameId)).toEqual([]);
  });
});

const altName = (nameType: string, lang: string, value: string) => ({
  nameType,
  name: { lang, value },
});

describe("findRemovedAltNames", () => {
  test("an edited name is not removed", () => {
    expect(
      findRemovedAltNames(
        [altName("translation", "en", "Oslo Central")],
        [altName("translation", "en", "Oslo S")],
      ),
    ).toEqual([]);
  });

  test("a removed name is listed by its saved index", () => {
    const saved = [
      altName("alias", "nor", "Jernbanetorget"),
      altName("alias", "nor", "Oslo S"),
    ];
    expect(findRemovedAltNames([saved[0]], saved)).toEqual([
      { element: saved[1], originalIndex: 1 },
    ]);
  });
});

describe("findRemovedAdjacentLinks", () => {
  const linked = [
    {
      id: "NSR:StopPlace:1",
      name: "A",
      adjacentSites: [{ ref: "NSR:StopPlace:2" }],
    },
    {
      id: "NSR:StopPlace:2",
      name: "B",
      adjacentSites: [{ ref: "NSR:StopPlace:1" }],
    },
  ];
  const unlinked = linked.map((child) => ({ ...child, adjacentSites: [] }));

  test("lists a saved link between two attached children that was unlinked", () => {
    expect(findRemovedAdjacentLinks(unlinked, linked)).toEqual([
      { id: "NSR:StopPlace:1", ref: "NSR:StopPlace:2", name: "A (1) ↔ B (2)" },
    ]);
  });

  test("a detached child's links are not listed", () => {
    expect(findRemovedAdjacentLinks([unlinked[0]], linked)).toEqual([]);
  });

  test("a kept link is not listed", () => {
    expect(findRemovedAdjacentLinks(linked, linked)).toEqual([]);
  });
});
