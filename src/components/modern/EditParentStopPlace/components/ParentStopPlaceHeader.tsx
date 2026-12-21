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

import { useIntl } from "react-intl";
import { Entities } from "../../../../models/Entities";
import { CenterMapButton, FavoriteButton } from "../../Shared";
import {
  ENTITY_HEADER_ICON_SIZE,
  EntityHeader,
} from "../../Shared/EditorShell";
import {
  hasChangedKey,
  useStopPlaceDirtyKeys,
} from "../../Shared/ElementStatus";
import { StopStatusBanner } from "../../Shared/StopStatus";
import { ParentStopPlaceHeaderProps } from "../types";
import { MultimodalStopIcon } from "../../Shared/entityIcons";

const HEADER_NAME_KEYS = ["name"] as const;

/**
 * The multimodal stop place's parts of the shared editor header, used in both
 * the expanded drawer and the collapsed MinimizedBar.
 */
export const ParentStopPlaceHeader: React.FC<ParentStopPlaceHeaderProps> = ({
  stopPlace,
  originalStopPlace,
  onGoBack,
  onToggle,
  isExpanded,
}) => {
  const { formatMessage } = useIntl();
  const dirtyKeys = useStopPlaceDirtyKeys();
  const { id, topographicPlace, parentTopographicPlace } = stopPlace;

  /* The live name, as the stop place header shows: the header and the name
     field must never disagree. */
  const title =
    stopPlace.name ||
    originalStopPlace?.name ||
    formatMessage({ id: "new_stop_title" });
  const placeLine = parentTopographicPlace
    ? `${topographicPlace}, ${parentTopographicPlace}`
    : topographicPlace;

  return (
    <EntityHeader
      icon={<MultimodalStopIcon sx={{ fontSize: ENTITY_HEADER_ICON_SIZE }} />}
      title={title}
      isTitleDirty={hasChangedKey(dirtyKeys, HEADER_NAME_KEYS)}
      placeLine={topographicPlace ? placeLine : undefined}
      id={id}
      centerMapButton={<CenterMapButton location={stopPlace.location} />}
      favouriteButton={
        id && (
          <FavoriteButton
            id={id}
            name={originalStopPlace.name}
            entityType={Entities.STOP_PLACE}
            isParent={true}
            topographicPlace={topographicPlace}
            parentTopographicPlace={parentTopographicPlace}
            location={stopPlace.position}
          />
        )
      }
      isExpanded={isExpanded}
      onToggle={onToggle}
      onClose={onGoBack}
      banner={<StopStatusBanner stopPlace={stopPlace} />}
    />
  );
};
