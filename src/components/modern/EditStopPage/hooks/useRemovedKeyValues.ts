/*
 *  Licensed under the EUPL, Version 1.2 or – as soon they will be approved by
 * the European Commission - subsequent versions of the EUPL (the "Licence");
 * You may not use this work except in compliance with the Licence.
 * You may obtain a copy of the Licence at:
 *
 *   https://joinup.ec.europa.eu/software/page/eupl
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the Licence is distributed on an "AS IS" basis,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the Licence for the specific language governing permissions and
 * limitations under the Licence. */

import { restoreRemovedElement } from "../../../../actions/RestoreActions.modern";
import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
import { findRemovedElements } from "../../Shared/ElementStatus";
import { KeyValue, KeyValuesOrigin } from "./useKeyValueForm";
import { useSavedQuay } from "./useSavedQuay";

interface RemovedKeyValues {
  /** Saved keys the draft no longer has, as they were saved. */
  removedKeyValues: KeyValue[];
  restoreKeyValue: (key: string) => void;
}

const isSameKey = (first: KeyValue, second: KeyValue) =>
  first.key === second.key;

/**
 * Staged key removals of the stop place or one of its quays (W3): the saved
 * keys missing from the draft, and Restore for each.
 */
export const useRemovedKeyValues = (
  keyValues: KeyValue[],
  origin: KeyValuesOrigin,
): RemovedKeyValues => {
  const dispatch = useAppDispatch();
  const isQuay = origin.type === "quay";
  const quayId = useAppSelector((state) =>
    isQuay
      ? ((state.stopPlace as any).current?.quays?.[origin.index]?.id as
          string | undefined)
      : undefined,
  );
  const savedQuay = useSavedQuay(quayId);
  const savedStopKeyValues = useAppSelector(
    (state) =>
      (state.stopPlace as any).originalCurrent?.keyValues as
        KeyValue[] | undefined,
  );
  const savedKeyValues = isQuay ? savedQuay?.keyValues : savedStopKeyValues;

  const removedKeyValues = findRemovedElements(
    keyValues,
    savedKeyValues,
    isSameKey,
  ).map(({ element }) => element);

  const restoreKeyValue = (key: string) => {
    if (isQuay && !quayId) return;
    dispatch(
      restoreRemovedElement(
        quayId ? { kind: "keyValue", key, quayId } : { kind: "keyValue", key },
      ),
    );
  };

  return { removedKeyValues, restoreKeyValue };
};
