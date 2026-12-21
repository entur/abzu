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
import ModalityIconTray from "../../../ReportPage/ModalityIconTray";
import { CopyIdButton } from "../../Shared";
import { StopPlace } from "../types";
import { ExpiredChip } from "../../Shared/ExpiredChip";
import { MultimodalStopIcon } from "../../Shared/entityIcons";
import { modalityIconStyle } from "../../Shared/modalityIconSizes";

interface GroupMemberLabelProps {
  stopPlace: StopPlace;
}

/** A member's modality icon, name, expiry and id, as its list row shows them. */
export const GroupMemberLabel: React.FC<GroupMemberLabelProps> = ({
  stopPlace,
}) => (
  <Box sx={{ display: "flex", alignItems: "center", minWidth: 0 }}>
    <Box sx={{ flexShrink: 0, mr: 1, display: "flex", alignItems: "center" }}>
      {stopPlace.isParent && stopPlace.children ? (
        <ModalityIconTray
          modalities={stopPlace.children.map((child) => ({
            stopPlaceType: child.stopPlaceType,
            submode: child.submode,
          }))}
        />
      ) : (
        <ModalityIconImg
          type={stopPlace.stopPlaceType}
          submode={stopPlace.submode}
          svgStyle={modalityIconStyle("medium")}
        />
      )}
      {stopPlace.adjacentSites && stopPlace.adjacentSites.length > 0 && (
        <MultimodalStopIcon
          sx={{ fontSize: "0.9rem", color: "text.secondary", ml: -0.5 }}
        />
      )}
    </Box>

    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
          {stopPlace.name}
        </Typography>
        {stopPlace.hasExpired && (
          <ExpiredChip hintId="group_member_expired_hint" />
        )}
      </Box>
      {stopPlace.id && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.25 }}>
          <Typography
            variant="caption"
            sx={{ color: "text.secondary", fontFamily: "monospace" }}
          >
            {stopPlace.id}
          </Typography>
          <CopyIdButton idToCopy={stopPlace.id} size="small" />
        </Box>
      )}
    </Box>
  </Box>
);
