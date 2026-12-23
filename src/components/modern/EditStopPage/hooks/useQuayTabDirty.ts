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

import { useMemo } from "react";
import { useAppSelector } from "../../../../store/hooks";
import {
  getChangedKeys,
  hasChangedKey,
  useElementStatusEnabled,
} from "../../Shared/ElementStatus";
import { QUAY_CLAIMED_TAB_KEYS } from "../quayTabs";
import { Quay } from "../types";
import { IsTabDirty } from "./useStopPlaceTabDirty";

/** A new quay has no saved copy: everything it holds is unsaved. */
const NO_SAVED_QUAY: Record<string, unknown> = {};

/**
 * Whether a tab of the quay panel holds unsaved edits to that quay, honouring
 * the element-status setting. The quay is matched to its saved copy by id, as
 * the quay list's row dots are.
 */
export const useQuayTabDirty = (quayIndex: number): IsTabDirty => {
  const isStatusEnabled = useElementStatusEnabled();
  const quay = useAppSelector(
    (state) => (state.stopPlace as any).current?.quays?.[quayIndex] as Quay,
  );
  const savedQuays = useAppSelector(
    (state) => (state.stopPlace as any).originalCurrent?.quays as Quay[],
  );

  const changedKeys = useMemo(() => {
    const savedQuay = quay?.id
      ? savedQuays?.find((candidate) => candidate.id === quay.id)
      : undefined;
    return getChangedKeys(
      quay as Record<string, unknown> | undefined,
      (savedQuay as Record<string, unknown> | undefined) ?? NO_SAVED_QUAY,
    );
  }, [quay, savedQuays]);

  return (keys?: readonly string[]) => {
    if (!isStatusEnabled) return false;
    if (keys) return hasChangedKey(changedKeys, keys);
    return [...changedKeys].some((key) => !QUAY_CLAIMED_TAB_KEYS.includes(key));
  };
};
