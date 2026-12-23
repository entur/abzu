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

import { replace } from "redux-first-history";
import { createThunk } from ".";
import type { AppDispatch } from "../store/store";
import * as types from "./Types";

const toUrl = (path: string, id: string): string => {
  const relativePath = path.startsWith("/") ? path.slice(1) : path;
  return `${import.meta.env.BASE_URL}${relativePath}${id}`;
};

/**
 * Like UserActions.navigateTo, but replaces the current history entry
 * (W5). For leaving a page that no longer makes sense to go Back to: a
 * /new route once the object is saved, or an object that was deleted.
 */
export const replaceTo =
  (path: string, id: string) =>
  (dispatch: AppDispatch): void => {
    dispatch(createThunk(types.NAVIGATE_TO, id));
    dispatch(replace(toUrl(path, id)));
  };

/** Like UserActions.navigateToMainAfterDelete, replacing the entry. */
export const replaceToMainAfterDelete =
  () =>
  (dispatch: AppDispatch): void => {
    dispatch(createThunk(types.NAVIGATE_TO_MAIN_AFTER_DELETE, null));
    dispatch(replace(toUrl("/", "")));
  };
