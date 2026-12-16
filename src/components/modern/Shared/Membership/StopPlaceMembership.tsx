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

import { MembershipProps } from "./types";
import { ChipRows } from "./variants/ChipRows";

/**
 * A stop place's parent and group memberships, as labelled chips. The other
 * layouts that were evaluated next to it were removed in round 3 (F-11).
 */
export const StopPlaceMembership: React.FC<MembershipProps> = (props) => {
  const { parentStop, groups } = props;
  const hasParent = !!parentStop;
  const hasGroups = !!groups?.length;
  if (!hasParent && !hasGroups) return null;

  return <ChipRows {...props} />;
};
