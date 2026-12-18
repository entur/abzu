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

import type { RemovedElement } from "../../Shared/ElementStatus";
import { AlternativeName } from "./types";

const isSameName = (first: AlternativeName, second: AlternativeName) =>
  JSON.stringify(first) === JSON.stringify(second);

/** Same type and language: the name was edited in place, not removed. */
const isSameSlot = (first: AlternativeName, second: AlternativeName) =>
  first.nameType === second.nameType && first.name?.lang === second.name?.lang;

/**
 * The saved alternative names the draft no longer has (W3). Names have no
 * id, so each saved name is first paired with an identical one, then with
 * an edited one of the same type and language; the rest are removed.
 */
export const findRemovedAltNames = (
  currentNames: AlternativeName[] | undefined | null,
  originalNames: AlternativeName[] | undefined | null,
): RemovedElement<AlternativeName>[] => {
  const unpaired = [...(currentNames ?? [])];
  const pairWith = (
    name: AlternativeName,
    isSame: (first: AlternativeName, second: AlternativeName) => boolean,
  ): boolean => {
    const index = unpaired.findIndex((candidate) => isSame(candidate, name));
    if (index === -1) return false;
    unpaired.splice(index, 1);
    return true;
  };

  const originals = (originalNames ?? []).map((element, originalIndex) => ({
    element,
    originalIndex,
  }));
  const notIdentical = originals.filter(
    ({ element }) => !pairWith(element, isSameName),
  );
  return notIdentical.filter(({ element }) => !pairWith(element, isSameSlot));
};
