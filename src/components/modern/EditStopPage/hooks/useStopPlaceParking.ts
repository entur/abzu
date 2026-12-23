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

interface UseStopPlaceParkingReturn {
  handleRemoveParking: (index: number) => void;
  handleParkingNameChange: (index: number, value: string) => void;
  handleParkingCapacityChange: (index: number, value: string) => void;
}

/**
 * Hook for parking removal and field edits
 */
export const useStopPlaceParking = (): UseStopPlaceParkingReturn => {
  const dispatch = useAppDispatch();

  /**
   * Removes the parking from local state only, with no confirm (W-D1): the
   * list keeps it as a pending row with Restore. Deletions of already-saved
   * parking are derived at save time (see `findStagedDeletions`).
   */
  const handleRemoveParking = useCallback(
    (index: number) => {
      dispatch(StopPlaceActions.removeElementByType(index, "parking"));
    },
    [dispatch],
  );

  const handleParkingNameChange = useCallback(
    (index: number, value: string) => {
      dispatch(StopPlaceActions.changeParkingName(index, value));
    },
    [dispatch],
  );

  const handleParkingCapacityChange = useCallback(
    (index: number, value: string) => {
      dispatch(
        StopPlaceActions.changeParkingTotalCapacity(index, Number(value)),
      );
    },
    [dispatch],
  );

  return {
    handleRemoveParking,
    handleParkingNameChange,
    handleParkingCapacityChange,
  };
};
