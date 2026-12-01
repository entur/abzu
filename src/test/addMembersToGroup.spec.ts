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
import * as types from "../actions/Types";

const MEMBER = "NSR:StopPlace:1";
const NEW_STOP = "NSR:StopPlace:2";
const LOOKUP = "lookup";

interface DispatchedAction {
  type: string;
  payload: unknown;
}

const lookedUp: string[][] = [];
const lookup = {
  respond: (): Promise<unknown> => Promise.resolve({ data: {} }),
};

vi.mock("../actions/TiamatActions.modern", () => ({
  getAddStopPlaceInfo: (ids: string[]) => ({ type: LOOKUP, ids }),
}));

const { addMembersToGroup } =
  await import("../actions/StopPlacesGroupActions.modern");

const runAdd = (stopPlaceIds: string[], isModified = false) => {
  const dispatched: DispatchedAction[] = [];
  const dispatch = (action: DispatchedAction & { ids?: string[] }) => {
    if (action.type !== LOOKUP) {
      dispatched.push(action);
      return action;
    }
    lookedUp.push(action.ids ?? []);
    return lookup.respond();
  };
  const getState = () => ({
    stopPlacesGroup: {
      isModified,
      current: { members: [{ id: MEMBER }] },
    },
  });
  const run = addMembersToGroup(stopPlaceIds)(
    dispatch as never,
    getState as never,
  );
  return { run, dispatched };
};

const respondWith = (response: unknown) => {
  lookup.respond = () => Promise.resolve(response);
};

const typesOf = (actions: DispatchedAction[]) =>
  actions.map(({ type }) => type);

describe("addMembersToGroup (F-90)", () => {
  beforeEach(() => {
    lookedUp.length = 0;
  });

  test("looks up nothing when every stop is already a member", async () => {
    const { run, dispatched } = runAdd([MEMBER]);
    await run;
    expect(lookedUp).toEqual([]);
    expect(dispatched).toEqual([]);
  });

  test("adds the new stops only", async () => {
    respondWith({
      data: { [NEW_STOP]: [{ id: NEW_STOP }], [MEMBER]: [{ id: MEMBER }] },
    });
    const { run, dispatched } = runAdd([MEMBER, NEW_STOP]);
    await run;
    expect(lookedUp).toEqual([[NEW_STOP]]);
    expect(typesOf(dispatched)).toEqual([
      types.REQUESTED_MEMBER_INFO,
      types.RECEIVED_MEMBERS_INFO,
    ]);
    expect(dispatched[1].payload).toEqual({
      data: { [NEW_STOP]: [{ id: NEW_STOP }] },
    });
  });

  test("a lookup with nothing new restores an unchanged group", async () => {
    respondWith({ data: { [NEW_STOP]: [{ id: MEMBER }] } });
    const { run, dispatched } = runAdd([NEW_STOP]);
    await run;
    expect(typesOf(dispatched)).toEqual([
      types.REQUESTED_MEMBER_INFO,
      types.RECEIVED_MEMBERS_INFO,
      types.DISCARDED_GOS_CHANGES,
    ]);
  });

  test("a group with other changes keeps them when nothing is added", async () => {
    respondWith({ data: {} });
    const { run, dispatched } = runAdd([NEW_STOP], true);
    await run;
    expect(typesOf(dispatched)).not.toContain(types.DISCARDED_GOS_CHANGES);
  });

  test("a failed lookup still clears the loader, then rejects", async () => {
    lookup.respond = () => Promise.reject(new Error("lookup failed"));
    const { run, dispatched } = runAdd([NEW_STOP]);
    await expect(run).rejects.toThrow("lookup failed");
    expect(typesOf(dispatched)).toEqual([
      types.REQUESTED_MEMBER_INFO,
      types.RECEIVED_MEMBERS_INFO,
      types.DISCARDED_GOS_CHANGES,
    ]);
  });
});
