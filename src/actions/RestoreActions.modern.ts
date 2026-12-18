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

import { createThunk } from ".";
import type { RemovedElementRef } from "../reducers/restoreRemovedElement";
import * as types from "./Types";

/** Restore on a stop place's staged removal (W3). */
export const restoreRemovedElement = (ref: RemovedElementRef) =>
  createThunk(types.RESTORED_REMOVED_ELEMENT, ref);

/** Restore on a removed group member (W3). */
export const restoreGroupMember = (memberId: string) =>
  createThunk(types.RESTORED_GROUP_MEMBER, memberId);
