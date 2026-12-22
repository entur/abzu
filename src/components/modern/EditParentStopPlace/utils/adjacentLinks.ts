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

import { AdjacentSite } from "../types";

interface ChildWithAdjacentSites {
  id: string;
  name?: string;
  adjacentSites?: Array<{ ref: string }> | null;
}

const ID_SEPARATOR = ":";
const LINK_SEPARATOR = " ↔ ";

/** "Arendal stasjon (380)": stops in one multimodal often share a name. */
const labelFor = (id: string, name: string | undefined): string => {
  const number = id.split(ID_SEPARATOR).pop();
  return name ? `${name} (${number})` : id;
};

const linkPairKey = (firstId: string, secondId: string): string =>
  [firstId, secondId]
    .sort((first, second) => first.localeCompare(second))
    .join(LINK_SEPARATOR);

/**
 * The adjacent-site links between a multimodal stop's children, one row per
 * pair. A link is stored on both children (AdjacentStopAdder), and only
 * there: the parent's own `adjacentSites` never holds them, so the drawer
 * read an empty list and hid its Attach button (WB5).
 */
export const findAdjacentLinks = (
  children: ChildWithAdjacentSites[],
): AdjacentSite[] => {
  const nameById = new Map(children.map((child) => [child.id, child.name]));
  const seenPairs = new Set<string>();
  const links: AdjacentSite[] = [];

  children.forEach((child) =>
    (child.adjacentSites ?? []).forEach(({ ref }) => {
      const pairKey = linkPairKey(child.id, ref);
      if (seenPairs.has(pairKey)) return;
      seenPairs.add(pairKey);
      links.push({
        id: child.id,
        ref,
        name: `${labelFor(child.id, child.name)}${LINK_SEPARATOR}${labelFor(ref, nameById.get(ref))}`,
      });
    }),
  );
  return links;
};

/**
 * Saved links the draft unlinked (W3). Only links whose two children are
 * both still attached: a detached child's links go with it, and Restore on
 * the child brings them back.
 */
export const findRemovedAdjacentLinks = (
  currentChildren: ChildWithAdjacentSites[],
  savedChildren: ChildWithAdjacentSites[],
): AdjacentSite[] => {
  const currentIds = new Set(currentChildren.map((child) => child.id));
  const currentPairs = new Set(
    findAdjacentLinks(currentChildren).map((link) =>
      linkPairKey(link.id, link.ref),
    ),
  );
  return findAdjacentLinks(savedChildren).filter(
    (link) =>
      currentIds.has(link.id) &&
      currentIds.has(link.ref) &&
      !currentPairs.has(linkPairKey(link.id, link.ref)),
  );
};
