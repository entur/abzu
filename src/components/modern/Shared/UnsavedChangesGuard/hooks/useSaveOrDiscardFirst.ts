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

import { useIntl } from "react-intl";
import { useAppSelector } from "../../../../../store/hooks";
import { findUnsavedEditor } from "../unsavedEditor";

/**
 * Why an immediate server write (merge, move, delete) is blocked: it would
 * reload the stop or group and drop the unsaved changes (W2, W-D2). Null
 * when there is nothing unsaved. Reads the same dirty state as the
 * leave guard.
 */
export const useSaveOrDiscardFirst = (): string | null => {
  const { formatMessage } = useIntl();
  const hasUnsavedChanges = useAppSelector(
    (state) =>
      findUnsavedEditor(state, state.router.location?.pathname ?? "") !== null,
  );
  return hasUnsavedChanges
    ? formatMessage({ id: "save_or_discard_first" })
    : null;
};
