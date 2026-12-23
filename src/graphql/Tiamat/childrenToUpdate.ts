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

import gql from "graphql-tag";
import Fragments from "./fragments";

/**
 * What a child update must carry besides its changes: Tiamat clears a
 * child's description and facilities when the update leaves them out.
 */
export const childrenToUpdateQuery = gql`
  query childrenToUpdate($parentId: String!) {
    stopPlace(id: $parentId) {
      id
      ... on ParentStopPlace {
        children {
          id
          description {
            value
            lang
          }
          facilities {
            ...SiteFacilitySet
          }
        }
      }
    }
  }
  ${Fragments.facilities.verbose}
`;
