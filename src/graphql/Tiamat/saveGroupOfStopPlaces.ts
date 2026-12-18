/*
 *  Licensed under the EUPL, Version 1.2 or – as soon they will be approved by
 *  the European Commission - subsequent versions of the EUPL (the "Licence");
 *  You may not use this work except in compliance with the Licence.
 *  You may obtain a copy of the Licence at:
 *
 *    https://joinup.ec.europa.eu/software/page/eupl
 *
 *  Unless required by applicable law or agreed to in writing, software
 *  distributed under the Licence is distributed on an "AS IS" basis,
 *  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 *  See the Licence for the specific language governing permissions and
 *  limitations under the Licence. */

import gql from "graphql-tag";
import Fragments from "./fragments";

/**
 * Modern copy of the legacy `mutateGroupOfStopPlaces` (mutations.js) that
 * also sends the version comment, which Tiamat accepts on
 * GroupOfStopPlacesInput (checked against the dev schema, W-D5). The
 * operation name is the same, so the shared reducer handles the result.
 */
export const saveGroupOfStopPlacesMutation = gql`
  mutation mutateGroupOfStopPlaces(
    $id: String
    $name: EmbeddableMultilingualStringInput!
    $description: EmbeddableMultilingualStringInput
    $members: [VersionLessEntityRefInput]
    $purposeOfGrouping: VersionLessEntityRefInput
    $versionComment: String
  ) {
    mutateGroupOfStopPlaces(
      GroupOfStopPlaces: {
        id: $id
        name: $name
        description: $description
        members: $members
        purposeOfGrouping: $purposeOfGrouping
        versionComment: $versionComment
      }
    ) {
      ...GroupOfStopPlaces
    }
  }
  ${Fragments.groupOfStopPlaces.verbose}
`;
