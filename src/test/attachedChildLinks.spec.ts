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

import { beforeEach, describe, expect, test, vi } from "vitest";

const PARENT_ID = "NSR:StopPlace:10";
const SAVED_CHILD_ID = "NSR:StopPlace:1";
const ATTACHED_CHILD_ID = "NSR:StopPlace:2";

const queries: { variables: unknown }[] = [];
const server: { children: unknown[] } = { children: [] };

vi.mock("../graphql/clients", () => ({
  getTiamatClient: () => ({
    query: async (payload: { variables: unknown }) => {
      queries.push(payload);
      return {
        data: { stopPlace: [{ id: PARENT_ID, children: server.children }] },
      };
    },
  }),
}));

const { getAttachedChildLinkUpdates } =
  await import("../actions/AttachedChildLinks.modern");

const run = (children: object[], attachedChildIds: string[]) =>
  getAttachedChildLinkUpdates(
    PARENT_ID,
    children,
    attachedChildIds,
  )(vi.fn() as any, () => ({ user: { auth: {} } }) as any);

const linked = (id: string, ref: string) => ({ id, adjacentSites: [{ ref }] });

beforeEach(() => {
  queries.length = 0;
  server.children = [
    {
      __typename: "StopPlace",
      id: ATTACHED_CHILD_ID,
      description: { __typename: "Text", value: "By the pier", lang: "nor" },
      facilities: [
        { __typename: "SiteFacilitySet", mobilityFacilityList: ["lowFloor"] },
      ],
    },
  ];
});

describe("getAttachedChildLinkUpdates", () => {
  test("sends the link with the description and facilities Tiamat would clear", async () => {
    const updates = await run(
      [
        linked(SAVED_CHILD_ID, ATTACHED_CHILD_ID),
        linked(ATTACHED_CHILD_ID, SAVED_CHILD_ID),
      ],
      [ATTACHED_CHILD_ID],
    );

    expect(queries[0].variables).toEqual({ parentId: PARENT_ID });
    expect(updates).toEqual([
      {
        id: ATTACHED_CHILD_ID,
        adjacentSites: [{ ref: SAVED_CHILD_ID }],
        description: { value: "By the pier", lang: "nor" },
        facilities: [{ mobilityFacilityList: ["lowFloor"] }],
      },
    ]);
  });

  test("sends and looks up nothing for an attached child without links", async () => {
    const updates = await run(
      [{ id: ATTACHED_CHILD_ID, adjacentSites: [] }],
      [ATTACHED_CHILD_ID],
    );

    expect(updates).toEqual([]);
    expect(queries).toHaveLength(0);
  });

  test("fails instead of clearing fields when the child isn't found", async () => {
    server.children = [];

    await expect(
      run([linked(ATTACHED_CHILD_ID, SAVED_CHILD_ID)], [ATTACHED_CHILD_ID]),
    ).rejects.toThrow(ATTACHED_CHILD_ID);
  });
});
