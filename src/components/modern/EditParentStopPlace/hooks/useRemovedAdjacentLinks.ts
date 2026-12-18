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

import { restoreRemovedElement } from "../../../../actions/RestoreActions.modern";
import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
import { AdjacentSite, ChildStopPlace } from "../types";
import { findRemovedAdjacentLinks } from "../utils/adjacentLinks";

interface RemovedAdjacentLinks {
  /** Saved links between two current children that the draft unlinked. */
  removedLinks: AdjacentSite[];
  restoreLink: (link: AdjacentSite) => void;
}

/** Staged unlinks between the children of the open multimodal stop place (W3). */
export const useRemovedAdjacentLinks = (
  children: ChildStopPlace[],
): RemovedAdjacentLinks => {
  const dispatch = useAppDispatch();
  const savedChildren = useAppSelector(
    (state) =>
      (state.stopPlace as any).originalCurrent?.children as
        ChildStopPlace[] | undefined,
  );

  const restoreLink = (link: AdjacentSite) => {
    dispatch(
      restoreRemovedElement({
        kind: "adjacentSite",
        childId: link.id,
        ref: link.ref,
      }),
    );
  };

  return {
    removedLinks: findRemovedAdjacentLinks(children, savedChildren ?? []),
    restoreLink,
  };
};
