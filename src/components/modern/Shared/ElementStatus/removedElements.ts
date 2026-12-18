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

export interface RemovedElement<TElement> {
  /** The element as it was saved. */
  element: TElement;
  /** Its place in the saved list. */
  originalIndex: number;
}

/**
 * The saved elements that the draft no longer has: staged removals (W3).
 * Derived from the two lists, so Discard and Restore clear them for free.
 */
export const findRemovedElements = <TElement>(
  currentElements: TElement[] | undefined | null,
  originalElements: TElement[] | undefined | null,
  isSame: (first: TElement, second: TElement) => boolean,
): RemovedElement<TElement>[] => {
  const current = currentElements ?? [];
  return (originalElements ?? []).flatMap((element, originalIndex) =>
    current.some((candidate) => isSame(candidate, element))
      ? []
      : [{ element, originalIndex }],
  );
};

interface ElementWithId {
  id?: string | null;
}

/** Same saved element: matched by id. */
export const isSameId = (first: ElementWithId, second: ElementWithId) =>
  Boolean(first.id) && first.id === second.id;
