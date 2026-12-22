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

import { expect, test } from "vitest";
import * as types from "../actions/Types";
import legacyStopPlaceReducer from "../reducers/stopPlaceReducer";

/* The reducer is legacy JS; its inferred state type is the initial one. */
const stopPlaceReducer = legacyStopPlaceReducer as (
  state: any,
  action: { type: string; payload?: unknown },
) => any;

test("a multimodal stop made from a stop isn't compared with that stop", () => {
  const openStop = {
    id: "NSR:StopPlace:1",
    alternativeNames: [{ nameType: "alias", name: { value: "Old" } }],
  };
  const newStopPlace = {
    isNewStop: true,
    isParent: true,
    name: "New",
    alternativeNames: [],
    children: [{ id: "NSR:StopPlace:1" }],
    location: [60, 10],
  };

  const state = stopPlaceReducer(
    {
      ...stopPlaceReducer(undefined, { type: "@@INIT" }),
      current: openStop,
      originalCurrent: openStop,
    },
    {
      type: types.CREATE_NEW_MULTIMODAL_STOP_FROM_EXISTING,
      payload: { newStopPlace, fromMain: false },
    },
  );

  expect(state.originalCurrent).toEqual(newStopPlace);
  expect(state.originalCurrent).not.toBe(state.current);
});
