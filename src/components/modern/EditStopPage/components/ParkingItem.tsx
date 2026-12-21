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

import React from "react";
import { useIntl } from "react-intl";
import { parkingTitleMessageId } from "../../../../models/parkingType";
import { ParkingItemProps } from "../types";
import { ElementListRow } from "./ElementListRow";

/** A parking in the stop's list; clicking opens the ParkingPanel. */
export const ParkingItem: React.FC<ParkingItemProps> = ({
  parking,
  index,
  status = "unchanged",
  ...rowProps
}) => {
  const { formatMessage } = useIntl();
  const title =
    parking.name ||
    parking.id?.split(":").pop() ||
    `${formatMessage({ id: "parking" })} ${index + 1}`;
  return (
    <ElementListRow
      {...rowProps}
      title={title}
      subtitle={
        parking.parkingType
          ? formatMessage({ id: parkingTitleMessageId(parking.parkingType) })
          : undefined
      }
      id={parking.id}
      status={status}
      focusColor="info.main"
      removeLabel={formatMessage({ id: "remove_parking" })}
    />
  );
};
