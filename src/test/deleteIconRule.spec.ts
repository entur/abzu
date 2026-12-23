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

/* F-32/F-73: delete for good = DeleteForever (red), deactivate = EventBusy,
   detach = LinkOff. A plain trash can blurred the three, so the modern UI
   must not import it again. W3: a staged removal (undone by Restore) uses
   the neutral RemoveCircleOutlineOutlined, never DeleteForever. */
const sources = import.meta.glob("../components/modern/**/*.tsx", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const PLAIN_TRASH = [
  /@mui\/icons-material\/Delete["']/,
  /@mui\/icons-material\/DeleteOutlined["']/,
  /@mui\/icons-material\/RemoveCircleOutline["']/,
  /\bDelete as \w+/,
];

/* Quay and parking rows draw their remove button in ElementListRow. */
const STAGED_REMOVAL_ROWS = [
  "EditStopPage/components/ElementListRow.tsx",
  "EditStopPage/components/QuayPanel.tsx",
  "EditStopPage/components/ParkingPanel.tsx",
  "EditStopPage/components/BoardingPositionRow.tsx",
  "EditStopPage/components/KeyValueRow.tsx",
  "Dialogs/AltNamesDialog/components/AltNameListItem.tsx",
];

const DELETE_FOREVER = /@mui\/icons-material\/DeleteForever["']/;

describe("delete icon rule (F-73)", () => {
  test("no modern component uses the plain trash icon", () => {
    const offenders = Object.entries(sources)
      .filter(([, code]) => PLAIN_TRASH.some((pattern) => pattern.test(code)))
      .map(([path]) => path);
    expect(Object.keys(sources).length).toBeGreaterThan(50);
    expect(offenders).toEqual([]);
  });

  test("staged removals use the neutral remove icon (W3)", () => {
    const sourceFor = (file: string) =>
      sources[`../components/modern/${file}`] ?? "";
    STAGED_REMOVAL_ROWS.forEach((file) => {
      expect(sourceFor(file)).toContain("RemoveCircleOutlineOutlined");
      expect(sourceFor(file)).not.toMatch(DELETE_FOREVER);
    });
  });
});
