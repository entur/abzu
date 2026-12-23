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

import { restoreGroupMember } from "../../../../actions/RestoreActions.modern";
import { useAppDispatch, useAppSelector } from "../../../../store/hooks";
import { findRemovedElements, isSameId } from "../../Shared/ElementStatus";
import { StopPlace } from "../types";

interface RemovedMembers {
  /** Saved members removed in the draft, as they were saved. */
  removedMembers: StopPlace[];
  restoreMember: (memberId: string) => void;
}

/** Staged member removals of the open group, with Restore (W3). */
export const useRemovedMembers = (members: StopPlace[]): RemovedMembers => {
  const dispatch = useAppDispatch();
  const savedMembers = useAppSelector(
    (state) =>
      (state.stopPlacesGroup as any).original?.members as
        StopPlace[] | undefined,
  );

  const restoreMember = (memberId: string) => {
    dispatch(restoreGroupMember(memberId));
  };

  return {
    removedMembers: findRemovedElements(members, savedMembers, isSameId).map(
      ({ element }) => element,
    ),
    restoreMember,
  };
};
