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
import { getQuayTitle } from "../../Shared/quayLabels";
import { QuayItemProps } from "../types";
import { ElementListRow } from "./ElementListRow";
import { QuayUsageWarning } from "./QuayUsageWarning";

/**
 * A quay in the stop's list; clicking opens the QuayPanel. A removed quay
 * warns on its pending row when journeys still use it (W3).
 */
export const QuayItem: React.FC<QuayItemProps> = ({
  quay,
  index,
  status = "unchanged",
  ...rowProps
}) => {
  const { formatMessage } = useIntl();
  return (
    <ElementListRow
      {...rowProps}
      title={getQuayTitle(quay, index, formatMessage)}
      subtitle={quay.description}
      id={quay.id}
      status={status}
      focusColor="success.main"
      removeLabel={formatMessage({ id: "remove_quay" })}
      consequence={<QuayUsageWarning quayId={quay.id ?? null} />}
    />
  );
};
