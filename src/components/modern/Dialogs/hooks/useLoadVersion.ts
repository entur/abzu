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

import { useCallback, useEffect } from "react";
import { getStopPlaceAndPathLinkByVersion } from "../../../../actions/TiamatActions.modern";
import { useAppDispatch } from "../../../../store/hooks";
import { useConfirmLeave } from "../../Shared/UnsavedChangesGuard";
import { useDialogMutation } from "./useDialogMutation";

const LOAD_VERSION_FAILED_MESSAGE_ID = "load_version_failed";

interface LoadVersion {
  isLoading: boolean;
  /** Set when the last load failed; the dialog shows it and stays open. */
  errorMessageId: string | null;
  loadVersion: (version: number | string) => void;
}

/**
 * Loads an older version of a stop into the editor. Loading replaces the
 * draft, so it first goes through the unsaved-changes guard (WB3). A failed
 * load keeps the dialog open with the reason (WB10); `onLoaded` runs only
 * after a successful load.
 */
export const useLoadVersion = (
  stopPlaceId: string,
  open: boolean,
  onLoaded: () => void,
): LoadVersion => {
  const dispatch = useAppDispatch();
  const confirmLeave = useConfirmLeave();
  const { isRunning, errorMessageId, run, resetError } = useDialogMutation(
    LOAD_VERSION_FAILED_MESSAGE_ID,
  );

  useEffect(() => {
    if (open) resetError();
  }, [open, resetError]);

  const loadVersion = useCallback(
    (version: number | string) =>
      confirmLeave(async () => {
        const loaded = await run(() =>
          dispatch(getStopPlaceAndPathLinkByVersion(stopPlaceId, version)),
        );
        if (loaded) onLoaded();
      }),
    [confirmLeave, run, dispatch, stopPlaceId, onLoaded],
  );

  return { isLoading: isRunning, errorMessageId, loadVersion };
};
