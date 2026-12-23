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

/**
 * The steps of a stop place save, run without touching the draft (WB1).
 *
 * The classic actions hand every result to the reducers at once. A staged
 * quay delete then replaced `current` and `originalCurrent` with the server
 * copy before the stop itself was saved, so a failed stop save threw the
 * user's edits away. Here each step returns its result with a `commit` that
 * hands it to the reducers later, once every step has succeeded.
 */

import { createApolloThunk, createThunk } from ".";
import { getTiamatClient } from "../graphql/clients";
import {
  deleteParkingMutation,
  mutateDeleteQuay,
  mutateParking,
  mutatePathLink,
  mutateStopPlace,
  updateChildOfParentStop,
} from "../graphql/Tiamat/mutations";
import mapToMutationVariables from "../modelUtils/mapToQueryVariables";
import type { AppDispatch, RootState } from "../store/store";
import { getContext } from "./TiamatActions";
import type { ParkingRef } from "../reducers/keepUnsavedParking";
import * as types from "./Types";

export interface DeferredMutation {
  data: any;
  /** Hands the result to the reducers, as the classic action did at once. */
  commit: () => void;
}

export interface DeferredStopSave extends DeferredMutation {
  id: string;
}

type DeferredThunk<Result> = (
  dispatch: AppDispatch,
  getState: () => RootState,
) => Promise<Result>;

const runDeferredMutation =
  (
    mutation: any,
    variables: Record<string, any>,
    /** The mutation's own field in `data`; an answer without it fails (W1). */
    resultField?: string,
  ): DeferredThunk<DeferredMutation> =>
  async (dispatch, getState) => {
    dispatch({ type: "GLOBAL_LOADING_START" });
    try {
      const result = await (getTiamatClient() as any).mutate({
        mutation,
        variables,
        fetchPolicy: "no-cache",
        context: await getContext((getState() as any).user.auth),
      });
      // Apollo rejects on GraphQL errors by default; this covers a client
      // configured to return them instead.
      if (result?.errors?.length) throw { errors: result.errors };
      if (resultField && !result?.data?.[resultField]) {
        throw new Error(`${resultField} returned nothing`);
      }
      return {
        data: result.data,
        commit: () =>
          dispatch(
            createApolloThunk(
              types.APOLLO_MUTATION_RESULT,
              result,
              mutation,
              variables,
            ),
          ),
      };
    } finally {
      dispatch({ type: "GLOBAL_LOADING_END" });
    }
  };

export const deleteStagedQuay = (stopPlaceId: string, quayId: string) =>
  runDeferredMutation(mutateDeleteQuay, { stopPlaceId, quayId }, "deleteQuay");

export const deleteStagedParking = (id: string) =>
  runDeferredMutation(deleteParkingMutation, { id }, "deleteParking");

/** Same mapping and mutation choice as the classic saveStopPlaceBasedOnType. */
export const saveStopPlaceDeferred =
  (
    stopPlace: any,
    userInput: { comment: string },
  ): DeferredThunk<DeferredStopSave> =>
  async (dispatch, getState) => {
    if (stopPlace.isChildOfParent) {
      const saved = await runDeferredMutation(
        updateChildOfParentStop,
        mapToMutationVariables.mapChildStopToVariables(stopPlace, userInput),
      )(dispatch, getState);
      // An empty list counts as an answer, so look for the parent itself.
      if (!saved.data?.mutateParentStopPlace?.[0]?.id) {
        throw new Error("Parent not returned");
      }
      return { ...saved, id: stopPlace.id };
    }
    const saved = await runDeferredMutation(
      mutateStopPlace,
      mapToMutationVariables.mapStopToVariables(stopPlace, userInput),
    )(dispatch, getState);
    const id = saved.data?.mutateStopPlace?.[0]?.id;
    if (!id) throw new Error("Id not returned");
    return { ...saved, id };
  };

export const savePathLinkDeferred = (pathLink: unknown) =>
  runDeferredMutation(mutatePathLink, { PathLink: pathLink }, "mutatePathlink");

export const saveParkingDeferred = (parking: unknown) =>
  runDeferredMutation(mutateParking, { Parking: parking }, "mutateParking");

/**
 * After the stop was saved but a later step failed: puts the unsaved parking
 * back on top of the saved stop.
 */
export const keepUnsavedParking = (
  parking: ParkingRef[] | undefined,
  savedParking: ParkingRef[] | undefined,
) => createThunk(types.KEPT_UNSAVED_PARKING, { parking, savedParking });
