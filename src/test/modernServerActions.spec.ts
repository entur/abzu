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

/* The modern actions that talk to Tiamat, with only its answers faked. */

type AnyRecord = Record<string, any>;

const server = vi.hoisted(() => ({
  answer: {} as unknown,
  requests: [] as Record<string, any>[],
}));

vi.mock("../graphql/clients", () => {
  const respond = async (request: Record<string, any>) => {
    server.requests.push(request);
    if (server.answer instanceof Error) throw server.answer;
    return server.answer;
  };
  return { getTiamatClient: () => ({ query: respond, mutate: respond }) };
});

const {
  getAddStopPlaceInfo,
  getGroupOfStopPlacesById,
  getStopPlaceVersions,
  saveGroupOfStopPlaces,
} = await import("../actions/TiamatActions.modern");
const { deleteStagedParking, deleteStagedQuay, saveStopPlaceDeferred } =
  await import("../actions/StopPlaceSaveSteps.modern");
const { replaceTo, replaceToMainAfterDelete } =
  await import("../actions/NavigationActions.modern");

const LOADING = ["GLOBAL_LOADING_START", "GLOBAL_LOADING_END"];

const run = async (thunk: unknown) => {
  const dispatched: AnyRecord[] = [];
  const dispatch = (action: AnyRecord) => {
    dispatched.push(action);
    return action;
  };
  const getState = () => ({ user: { auth: {} } });
  const outcome = await Promise.resolve()
    .then(() => (thunk as any)(dispatch, getState))
    .then(
      (value) => ({ value, error: undefined }),
      (error) => ({ value: undefined, error }),
    );
  return { ...outcome, dispatched, sent: dispatched.map(({ type }) => type) };
};

beforeEach(() => {
  (window as any).config = {};
  server.answer = {};
  server.requests = [];
});

describe("saveGroupOfStopPlaces", () => {
  const variables = { name: { value: "Group" }, versionComment: "why" };

  test("sends the version comment and resolves with the group's id", async () => {
    server.answer = { data: { mutateGroupOfStopPlaces: { id: "G1" } } };
    const { value, sent } = await run(saveGroupOfStopPlaces(variables));
    expect(value).toBe("G1");
    expect(server.requests[0].variables).toEqual(variables);
    expect(sent).toEqual([
      LOADING[0],
      types.APOLLO_MUTATION_RESULT,
      LOADING[1],
    ]);
  });

  test("an answer without the group is a failure, and loading still ends", async () => {
    server.answer = { data: { mutateGroupOfStopPlaces: null } };
    const { error, sent } = await run(saveGroupOfStopPlaces(variables));
    expect(error).toEqual(new Error("Group not saved"));
    expect(sent).toEqual(LOADING);
  });
});

describe("loading", () => {
  test("the version history goes to its own state, not over the draft (WB3)", async () => {
    server.answer = { data: { versions: [{ version: "2" }] } };
    const { dispatched } = await run(getStopPlaceVersions("S1"));
    expect(dispatched).toEqual([
      { type: types.RECEIVED_STOP_PLACE_VERSIONS, payload: [{ version: "2" }] },
    ]);
  });

  test("a group and the stops to add to it reach the reducers", async () => {
    const group = await run(getGroupOfStopPlacesById("G1"));
    const members = await run(getAddStopPlaceInfo(["NSR:StopPlace:1"]));
    expect(server.requests[0].variables).toEqual({ id: "G1" });
    expect(group.sent).toEqual([types.APOLLO_QUERY_RESULT]);
    expect(members.sent).toEqual([types.APOLLO_QUERY_RESULT]);
  });
});

describe("the steps of a stop save (WB1)", () => {
  const stop = (overrides: AnyRecord = {}) => ({
    id: "S1",
    name: "Stop",
    stopPlaceType: "onstreetBus",
    location: [60, 10],
    quays: [],
    ...overrides,
  });

  test("a step reaches the reducers only when it is committed", async () => {
    server.answer = { data: { deleteQuay: { id: "S1" } } };
    const { value, dispatched, sent } = await run(deleteStagedQuay("S1", "Q1"));
    expect(server.requests[0].variables).toEqual({
      stopPlaceId: "S1",
      quayId: "Q1",
    });
    expect(sent).toEqual(LOADING);
    value.commit();
    expect(dispatched.at(-1)?.type).toBe(types.APOLLO_MUTATION_RESULT);
  });

  test("an answer without its result fails (W1)", async () => {
    server.answer = { data: { deleteParking: false } };
    const { error, sent } = await run(deleteStagedParking("P1"));
    expect(error).toEqual(new Error("deleteParking returned nothing"));
    expect(sent).toEqual(LOADING);
  });

  test("errors in the answer fail the step", async () => {
    const errors = [{ message: "refused" }];
    server.answer = { errors, data: {} };
    const { error } = await run(deleteStagedParking("P1"));
    expect(error).toEqual({ errors });
  });

  test("a stop save needs the saved stop's id", async () => {
    server.answer = { data: { mutateStopPlace: [{ id: "S9" }] } };
    const saved = await run(saveStopPlaceDeferred(stop(), { comment: "" }));
    expect(saved.value.id).toBe("S9");

    server.answer = { data: { mutateStopPlace: [] } };
    const lost = await run(saveStopPlaceDeferred(stop(), { comment: "" }));
    expect(lost.error).toEqual(new Error("Id not returned"));
  });

  const childStop = () =>
    stop({ isChildOfParent: true, parentStop: { id: "PARENT" } });

  test("a child stop keeps its own id", async () => {
    server.answer = { data: { mutateParentStopPlace: [{ id: "PARENT" }] } };
    const { value } = await run(
      saveStopPlaceDeferred(childStop(), { comment: "" }),
    );
    expect(value.id).toBe("S1");
  });

  test.each([
    { answer: "nothing", mutateParentStopPlace: null },
    { answer: "an empty list", mutateParentStopPlace: [] },
  ])(
    "a child stop's save fails when Tiamat answers with $answer",
    async ({ mutateParentStopPlace }) => {
      server.answer = { data: { mutateParentStopPlace } };
      const { error, sent } = await run(
        saveStopPlaceDeferred(childStop(), { comment: "" }),
      );
      expect(error).toEqual(new Error("Parent not returned"));
      expect(sent).toEqual(LOADING);
    },
  );
});

describe("replacing the history entry (W5)", () => {
  const replacedUrl = (action: AnyRecord | undefined) => action?.payload;

  test.each(["/stop_place/", "stop_place/"])(
    "goes to the saved object's page from %s",
    async (path) => {
      const { dispatched } = await run(replaceTo(path, "S1"));
      expect(dispatched[0]).toEqual({ type: types.NAVIGATE_TO, payload: "S1" });
      expect(replacedUrl(dispatched[1])).toEqual({
        method: "replace",
        args: ["/stop_place/S1"],
      });
    },
  );

  test("goes to the start page after a delete", async () => {
    const { dispatched } = await run(replaceToMainAfterDelete());
    expect(dispatched[0].type).toBe(types.NAVIGATE_TO_MAIN_AFTER_DELETE);
    expect(replacedUrl(dispatched[1])).toEqual({
      method: "replace",
      args: ["/"],
    });
  });
});
