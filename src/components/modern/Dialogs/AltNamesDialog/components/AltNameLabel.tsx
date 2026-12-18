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

import { Typography } from "@mui/material";
import React from "react";
import { useIntl } from "react-intl";
import * as altNameConfig from "../../../../../config/altNamesConfig";
import { AlternativeName } from "../types";

interface AltNameLabelProps {
  altName: AlternativeName;
}

/** The type, value and language columns of an alternative name row. */
export const AltNameLabel: React.FC<AltNameLabelProps> = ({ altName }) => {
  const { formatMessage } = useIntl();

  const nameTypeLabel = altNameConfig.allNameTypes.includes(altName.nameType)
    ? formatMessage({ id: `altNamesDialog_nameTypes_${altName.nameType}` })
    : formatMessage({ id: "not_assigned" });
  const languageLabel = altNameConfig.languages.includes(altName.name.lang)
    ? formatMessage({ id: `altNamesDialog_languages_${altName.name.lang}` })
    : formatMessage({ id: "not_assigned" });

  return (
    <>
      <Typography variant="body2" sx={{ flex: 1, minWidth: 120 }}>
        {nameTypeLabel}
      </Typography>
      <Typography variant="body2" sx={{ flex: 2, px: 1 }}>
        {altName.name.value}
      </Typography>
      <Typography variant="body2" sx={{ flex: 1, color: "text.secondary" }}>
        {languageLabel}
      </Typography>
    </>
  );
};
