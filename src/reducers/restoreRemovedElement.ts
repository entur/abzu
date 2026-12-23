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

/**
 * Restore for staged removals (W3, W-D1). A removal is staged: the element
 * is gone from `current` but still in the saved original. Restore copies it
 * back from the original, at its original place among the elements that
 * are still there.
 */

type Item = Record<string, any>;
type Stop = Record<string, any>;

const IMPORTED_ID_KEY = "imported-id";

export type RemovedElementRef =
  | { kind: "quay"; id: string }
  | { kind: "parking"; id: string }
  | { kind: "child"; id: string }
  | { kind: "boardingPosition"; quayId: string; id: string }
  | { kind: "keyValue"; key: string; quayId?: string }
  | { kind: "alternativeName"; originalIndex: number }
  | { kind: "adjacentSite"; childId: string; ref: string };

const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value));

const sameJson = (first: unknown, second: unknown): boolean =>
  JSON.stringify(first) === JSON.stringify(second);

/** Puts `restored` after the last current item that precedes it in the original. */
export const insertInOriginalOrder = <T>(
  current: T[],
  original: T[],
  restored: T,
  isSame: (first: T, second: T) => boolean,
): T[] => {
  if (current.some((item) => isSame(item, restored))) return current;
  const restoredIndex = original.findIndex((item) => isSame(item, restored));
  let insertAt = 0;
  current.forEach((item, index) => {
    const originalIndex = original.findIndex((other) => isSame(other, item));
    if (originalIndex !== -1 && originalIndex < restoredIndex) {
      insertAt = index + 1;
    }
  });
  return [...current.slice(0, insertAt), restored, ...current.slice(insertAt)];
};

const byId = (first: Item, second: Item) => first.id === second.id;

const restoreById = (
  current: Item[] | undefined,
  original: Item[] | undefined,
  id: string,
): Item[] | undefined => {
  const restored = original?.find((item) => item.id === id);
  if (!restored) return current;
  return insertInOriginalOrder(
    current ?? [],
    original ?? [],
    copy(restored),
    byId,
  );
};

const restoreKeyValue = (current: Stop, original: Stop, key: string): Stop => {
  const restored = original.keyValues?.find((pair: Item) => pair.key === key);
  if (!restored) return current;
  return {
    ...current,
    keyValues: insertInOriginalOrder(
      current.keyValues ?? [],
      original.keyValues ?? [],
      copy(restored),
      (first, second) => first.key === second.key,
    ),
    ...(key === IMPORTED_ID_KEY
      ? { importedId: copy(original.importedId) }
      : {}),
  };
};

const updateQuay = (
  stop: Stop,
  original: Stop,
  quayId: string,
  update: (quay: Item, originalQuay: Item) => Item,
): Stop => {
  const originalQuay = original.quays?.find((quay: Item) => quay.id === quayId);
  if (!originalQuay) return stop;
  return {
    ...stop,
    quays: (stop.quays ?? []).map((quay: Item) =>
      quay.id === quayId ? update(quay, originalQuay) : quay,
    ),
  };
};

const linkSide = (children: Item[], childId: string, ref: string): Item[] =>
  children.map((child) => {
    if (child.id !== childId) return child;
    const sites: Item[] = child.adjacentSites ?? [];
    if (sites.some((site) => site.ref === ref)) return child;
    return { ...child, adjacentSites: [...sites, { ref }] };
  });

/** The stop place with the removed element back; unchanged if it can't be found. */
export const restoreRemovedElement = (
  current: Stop,
  original: Stop,
  ref: RemovedElementRef,
): Stop => {
  const next = copy(current);
  switch (ref.kind) {
    case "quay":
      return {
        ...next,
        quays: restoreById(next.quays, original.quays, ref.id),
      };
    case "parking":
      return {
        ...next,
        parking: restoreById(next.parking, original.parking, ref.id),
      };
    case "child":
      return {
        ...next,
        children: restoreById(next.children, original.children, ref.id),
      };
    case "boardingPosition":
      return updateQuay(next, original, ref.quayId, (quay, originalQuay) => ({
        ...quay,
        boardingPositions: restoreById(
          quay.boardingPositions,
          originalQuay.boardingPositions,
          ref.id,
        ),
      }));
    case "keyValue":
      return ref.quayId
        ? updateQuay(next, original, ref.quayId, (quay, originalQuay) =>
            restoreKeyValue(quay, originalQuay, ref.key),
          )
        : restoreKeyValue(next, original, ref.key);
    case "alternativeName": {
      const restored = original.alternativeNames?.[ref.originalIndex];
      if (!restored) return next;
      return {
        ...next,
        alternativeNames: insertInOriginalOrder(
          next.alternativeNames ?? [],
          original.alternativeNames ?? [],
          copy(restored),
          sameJson,
        ),
      };
    }
    case "adjacentSite":
      return {
        ...next,
        children: linkSide(
          linkSide(next.children ?? [], ref.childId, ref.ref),
          ref.ref,
          ref.childId,
        ),
      };
    default:
      return next;
  }
};

/** A group with the removed member back from the saved group. */
export const restoreGroupMember = (
  current: Item,
  original: Item,
  memberId: string,
): Item => ({
  ...current,
  members: restoreById(current.members, original.members, memberId) ?? [],
});

/** Still modified after a restore, unless everything is back as saved. */
export const isStillModified = (current: unknown, original: unknown): boolean =>
  !sameJson(current, original);
