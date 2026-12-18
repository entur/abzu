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
import { findAdjacentLinks } from "../components/modern/EditParentStopPlace/utils/adjacentLinks";

/* WB5: links live on the children, both sides of each pair. */
describe("findAdjacentLinks", () => {
  test("lists each linked pair once", () => {
    const links = findAdjacentLinks([
      {
        id: "NSR:StopPlace:380",
        name: "Arendal stasjon",
        adjacentSites: [{ ref: "NSR:StopPlace:24632" }],
      },
      {
        id: "NSR:StopPlace:24632",
        name: "Arendal stasjon",
        adjacentSites: [{ ref: "NSR:StopPlace:380" }],
      },
      { id: "NSR:StopPlace:383", name: "Arendal stasjon", adjacentSites: [] },
    ]);
    expect(links).toEqual([
      {
        id: "NSR:StopPlace:380",
        ref: "NSR:StopPlace:24632",
        name: "Arendal stasjon (380) ↔ Arendal stasjon (24632)",
      },
    ]);
  });

  test("is empty when no child has links", () => {
    expect(
      findAdjacentLinks([
        { id: "NSR:StopPlace:1", name: "A" },
        { id: "NSR:StopPlace:2", name: "B", adjacentSites: null },
      ]),
    ).toEqual([]);
  });

  test("falls back to the id for a stop outside the children", () => {
    const [link] = findAdjacentLinks([
      {
        id: "NSR:StopPlace:1",
        name: "A",
        adjacentSites: [{ ref: "NSR:StopPlace:9" }],
      },
    ]);
    expect(link.name).toBe("A (1) ↔ NSR:StopPlace:9");
  });
});
