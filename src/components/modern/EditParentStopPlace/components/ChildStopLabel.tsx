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

import { Box, Typography } from "@mui/material";
import ModalityIconImg from "../../../MainPage/ModalityIconImg";
import { CopyIdButton } from "../../Shared";
import { ChildStopPlace } from "../types";
import { modalityIconStyle } from "../../Shared/modalityIconSizes";

interface ChildStopLabelProps {
  child: ChildStopPlace;
}

/** A child's modality icon, name and id, as its list row shows them. */
export const ChildStopLabel: React.FC<ChildStopLabelProps> = ({ child }) => (
  <Box sx={{ display: "flex", alignItems: "center", minWidth: 0 }}>
    <Box sx={{ flexShrink: 0, mr: 1 }}>
      <ModalityIconImg
        type={child.stopPlaceType}
        submode={child.submode}
        svgStyle={modalityIconStyle("medium")}
      />
    </Box>
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
        {child.name}
      </Typography>
      {child.id && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.25 }}>
          <Typography
            variant="caption"
            sx={{ color: "text.secondary", fontFamily: "monospace" }}
          >
            {child.id}
          </Typography>
          <CopyIdButton idToCopy={child.id} size="small" />
        </Box>
      )}
    </Box>
  </Box>
);
