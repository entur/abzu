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

import { getTiamatClient } from "../graphql/clients";
import { childrenToUpdateQuery } from "../graphql/Tiamat/childrenToUpdate";
import mapToMutationVariables from "../modelUtils/mapToQueryVariables";
import type { AppDispatch, RootState } from "../store/store";
import { getContext } from "./TiamatActions";

interface AdjacentSiteRef {
  ref: string;
}

interface ChildWithLinks {
  id?: string;
  adjacentSites?: AdjacentSiteRef[] | null;
}

export interface ChildLinkUpdate {
  id: string;
  adjacentSites: AdjacentSiteRef[];
  description: { value: string; lang?: string } | null;
  facilities: Record<string, string[]>[] | null;
}

/**
 * The adjacent links of children that were attached in this save, as child
 * updates for the parent save. The editor knows too little about a newly
 * attached child to send all of it (F-36), so only its links are sent, with
 * the two fields Tiamat would otherwise clear. Run it after the attach.
 */
export const getAttachedChildLinkUpdates =
  (
    parentId: string,
    draftChildren: ChildWithLinks[],
    attachedChildIds: string[],
  ) =>
  async (
    _dispatch: AppDispatch,
    getState: () => RootState,
  ): Promise<ChildLinkUpdate[]> => {
    const linkedChildren = draftChildren.filter(
      (child) =>
        child.id &&
        attachedChildIds.includes(child.id) &&
        child.adjacentSites?.length,
    );
    if (!linkedChildren.length) return [];

    const result = await (getTiamatClient() as any).query({
      query: childrenToUpdateQuery,
      variables: { parentId },
      fetchPolicy: "no-cache",
      context: await getContext((getState() as any).user.auth),
    });
    const savedChildren: ChildLinkUpdate[] =
      result.data?.stopPlace?.[0]?.children ?? [];

    const updates = linkedChildren.map(({ id, adjacentSites }) => {
      const saved = savedChildren.find((child) => child.id === id);
      if (!saved) throw new Error(`${id} is not among the saved children`);
      return {
        id: saved.id,
        adjacentSites: (adjacentSites ?? []).map(({ ref }) => ({ ref })),
        description: saved.description,
        facilities: saved.facilities,
      };
    });
    const plainUpdates: ChildLinkUpdate[] = JSON.parse(JSON.stringify(updates));
    mapToMutationVariables.removeTypeNameRecursively(plainUpdates);
    return plainUpdates;
  };
