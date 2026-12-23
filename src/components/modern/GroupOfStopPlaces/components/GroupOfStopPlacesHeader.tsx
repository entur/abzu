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

import { Box, Tooltip } from "@mui/material";
import { useIntl } from "react-intl";
import { Entities } from "../../../../models/Entities";
import { CenterMapButton, FavoriteButton } from "../../Shared";
import {
  ENTITY_HEADER_ICON_SIZE,
  EntityHeader,
} from "../../Shared/EditorShell";
import { useGroupFieldDirty } from "../hooks/useGroupFieldDirty";
import { useGroupMemberFit } from "../hooks/useGroupMemberFit";
import { GroupOfStopPlacesHeaderProps, GroupTopographicPlace } from "../types";
import { GroupOfStopPlacesIcon } from "../../Shared/entityIcons";

const formatPlace = (place: GroupTopographicPlace) =>
  `${place.topographicPlace}, ${place.parentTopographicPlace}`;

/**
 * The group's parts of the shared editor header, used in both the expanded
 * drawer and the collapsed MinimizedBar.
 */
export const GroupOfStopPlacesHeader: React.FC<
  GroupOfStopPlacesHeaderProps
> = ({
  groupOfStopPlaces,
  originalGOS,
  centerPosition,
  onGoBack,
  onToggle,
  isExpanded,
}) => {
  const fitToMembers = useGroupMemberFit();
  const { formatMessage } = useIntl();
  const { name: isNameDirty } = useGroupFieldDirty();
  const { id } = groupOfStopPlaces;

  /* The live name, as the stop place header shows: the header and the name
     field must never disagree. */
  const title =
    groupOfStopPlaces.name ||
    originalGOS?.name ||
    formatMessage({ id: "you_are_creating_group" });

  // A group spans its members' municipalities, so this is a list rather than
  // the single value a stop place shows. Keep the header on one line: first
  // place inline, the rest behind a "+N" tooltip.
  const [firstPlace, ...otherPlaces] =
    groupOfStopPlaces.topographicPlaces ?? originalGOS?.topographicPlaces ?? [];

  const placeLine = firstPlace && (
    <>
      {formatPlace(firstPlace)}
      {otherPlaces.length > 0 && (
        <Tooltip
          title={otherPlaces.map((place) => (
            <Box key={formatPlace(place)}>{formatPlace(place)}</Box>
          ))}
        >
          <Box
            component="span"
            sx={{ ml: 0.5, borderBottom: "1px dotted", cursor: "default" }}
          >
            {`+${otherPlaces.length}`}
          </Box>
        </Tooltip>
      )}
    </>
  );

  return (
    <EntityHeader
      icon={
        <GroupOfStopPlacesIcon sx={{ fontSize: ENTITY_HEADER_ICON_SIZE }} />
      }
      title={title}
      isTitleDirty={isNameDirty}
      placeLine={placeLine}
      id={id}
      centerMapButton={
        <CenterMapButton
          location={centerPosition}
          onLocate={fitToMembers}
          labelId="center_map_on_group"
        />
      }
      favouriteButton={
        id && (
          <FavoriteButton
            id={id}
            name={originalGOS?.name ?? groupOfStopPlaces.name}
            entityType={Entities.GROUP_OF_STOP_PLACE}
          />
        )
      }
      isExpanded={isExpanded}
      onToggle={onToggle}
      onClose={onGoBack}
    />
  );
};
