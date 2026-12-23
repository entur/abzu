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

import { useCallback } from "react";
import { StopPlaceActions } from "../../../../actions";
import { useAppDispatch } from "../../../../store/hooks";

interface UseStopPlaceQuaysReturn {
  handleRemoveQuay: (index: number) => void;
  handleQuayPublicCodeChange: (index: number, value: string) => void;
  handleQuayPrivateCodeChange: (index: number, value: string) => void;
  handleQuayDescriptionChange: (index: number, value: string) => void;
}

/**
 * Hook for quay removal and field edits
 * Index-based approach matches the Redux state shape for quays
 */
export const useStopPlaceQuays = (): UseStopPlaceQuaysReturn => {
  const dispatch = useAppDispatch();

  /**
   * Removes the quay from local state only, with no confirm (W-D1): the
   * list keeps it as a pending row with Restore, and warns there when
   * journeys still use it. Deletions of already-saved quays are derived at
   * save time by diffing against `originalCurrent` (see `findStagedDeletions`).
   */
  const handleRemoveQuay = useCallback(
    (index: number) => {
      dispatch(StopPlaceActions.removeElementByType(index, "quay"));
    },
    [dispatch],
  );

  const handleQuayPublicCodeChange = useCallback(
    (index: number, value: string) => {
      dispatch(StopPlaceActions.changePublicCodeName(index, value, "quay"));
    },
    [dispatch],
  );

  const handleQuayPrivateCodeChange = useCallback(
    (index: number, value: string) => {
      dispatch(StopPlaceActions.changePrivateCodeName(index, value, "quay"));
    },
    [dispatch],
  );

  const handleQuayDescriptionChange = useCallback(
    (index: number, value: string) => {
      dispatch(StopPlaceActions.changeElementDescription(index, value, "quay"));
    },
    [dispatch],
  );

  return {
    handleRemoveQuay,
    handleQuayPublicCodeChange,
    handleQuayPrivateCodeChange,
    handleQuayDescriptionChange,
  };
};
