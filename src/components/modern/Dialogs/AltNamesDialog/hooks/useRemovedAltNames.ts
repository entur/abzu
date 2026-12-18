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

import { restoreRemovedElement } from "../../../../../actions/RestoreActions.modern";
import { useAppDispatch, useAppSelector } from "../../../../../store/hooks";
import type { RemovedElement } from "../../../Shared/ElementStatus";
import { findRemovedAltNames } from "../removedAltNames";
import { AlternativeName } from "../types";

interface RemovedAltNames {
  removedAltNames: RemovedElement<AlternativeName>[];
  restoreAltName: (originalIndex: number) => void;
}

/** Staged removals of the open stop place's alternative names, with Restore (W3). */
export const useRemovedAltNames = (
  altNames: AlternativeName[],
): RemovedAltNames => {
  const dispatch = useAppDispatch();
  const savedAltNames = useAppSelector(
    (state) =>
      (state.stopPlace as any).originalCurrent?.alternativeNames as
        AlternativeName[] | undefined,
  );

  const restoreAltName = (originalIndex: number) => {
    dispatch(restoreRemovedElement({ kind: "alternativeName", originalIndex }));
  };

  return {
    removedAltNames: findRemovedAltNames(altNames, savedAltNames),
    restoreAltName,
  };
};
