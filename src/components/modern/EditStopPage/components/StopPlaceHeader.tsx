/*
 *  Licensed under the EUPL, Version 1.2 or – as soon they will be approved by
 * the European Commission - subsequent versions of the EUPL (the "Licence");
 * You may not use this work except in compliance with the Licence.
 * You may obtain a copy of the Licence at:
 *
 *   https://joinup.ec.europa.eu/software/page/eupl
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the Licence is distributed on an "AS IS" basis,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the Licence for the specific language governing permissions and
 * limitations under the Licence. */

import React from "react";
import { Entities } from "../../../../models/Entities";
import ModalityIconImg from "../../../MainPage/ModalityIconImg";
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
import { StopPlace } from "../types";

/** The header owns no fields of its own; it mirrors the stop place name. */
const HEADER_NAME_KEYS = ["name"] as const;

export interface StopPlaceHeaderProps {
  stopPlace: StopPlace;
  stopName: string;
  /** Called when the close (X) button is clicked. Not rendered when undefined. */
  onClose?: () => void;
  /** Called to toggle the drawer open/closed. */
  onToggle: () => void;
  /** True = drawer is open → show ExpandLess. False = drawer is collapsed → show ExpandMore. */
  isExpanded: boolean;
}

/**
 * The stop place's parts of the shared editor header, used in both the
 * expanded drawer and the collapsed MinimizedBar.
 */
export const StopPlaceHeader: React.FC<StopPlaceHeaderProps> = ({
  stopPlace,
  stopName,
  onClose,
  onToggle,
  isExpanded,
}) => {
  const dirtyKeys = useStopPlaceDirtyKeys();
  const { id, topographicPlace, parentTopographicPlace } = stopPlace;
  const placeLine = parentTopographicPlace
    ? `${topographicPlace}, ${parentTopographicPlace}`
    : topographicPlace;

  return (
    <EntityHeader
      icon={
        <ModalityIconImg
          type={stopPlace.stopPlaceType || "other"}
          submode={stopPlace.submode}
          svgStyle={{
            width: ENTITY_HEADER_ICON_SIZE,
            height: ENTITY_HEADER_ICON_SIZE,
          }}
        />
      }
      title={stopName}
      isTitleDirty={hasChangedKey(dirtyKeys, HEADER_NAME_KEYS)}
      placeLine={topographicPlace ? placeLine : undefined}
      id={id}
      centerMapButton={<CenterMapButton location={stopPlace.location} />}
      favouriteButton={
        id && (
          <FavoriteButton
            id={id}
            name={stopPlace.name}
            entityType={Entities.STOP_PLACE}
            stopPlaceType={stopPlace.stopPlaceType}
            submode={stopPlace.submode ?? undefined}
            topographicPlace={topographicPlace}
            parentTopographicPlace={parentTopographicPlace}
            location={stopPlace.location}
          />
        )
      }
      isExpanded={isExpanded}
      onToggle={onToggle}
      onClose={onClose}
      banner={<StopStatusBanner stopPlace={stopPlace} />}
    />
  );
};
