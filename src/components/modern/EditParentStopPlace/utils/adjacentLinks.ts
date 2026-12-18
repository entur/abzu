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
      const pairKey = [child.id, ref].sort().join(LINK_SEPARATOR);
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
