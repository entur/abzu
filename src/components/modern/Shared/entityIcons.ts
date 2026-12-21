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

import AdjustIcon from "@mui/icons-material/Adjust";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import DirectionsBikeIcon from "@mui/icons-material/DirectionsBike";
import GroupWorkIcon from "@mui/icons-material/GroupWork";
import LinkIcon from "@mui/icons-material/Link";
import LinkOffIcon from "@mui/icons-material/LinkOff";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import LocalParkingIcon from "@mui/icons-material/LocalParking";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import NearMeIcon from "@mui/icons-material/NearMe";
import ShortTextIcon from "@mui/icons-material/ShortText";
import VpnKeyIcon from "@mui/icons-material/VpnKey";

/*
 * One icon per concept, so the same thing looks the same everywhere (C6).
 * Import the concept, not the MUI icon, wherever one of these is meant.
 * `Navigation` stays the quay's bearing arrow and is not a concept here.
 */

/* Things */
export const MultimodalStopIcon = AccountTreeIcon;
export const GroupOfStopPlacesIcon = GroupWorkIcon;
export const QuayIcon = LocationOnIcon;
export const ParkAndRideIcon = LocalParkingIcon;
export const BikeParkingIcon = DirectionsBikeIcon;
export const BoardingPositionIcon = NearMeIcon;
export const TagsIcon = LocalOfferOutlinedIcon;
export const AlternativeNamesIcon = ShortTextIcon;
export const KeyValuesIcon = VpnKeyIcon;
export const AdjacentStopsIcon = CompareArrowsIcon;

/* Actions */
export const AttachIcon = LinkIcon;
export const DetachIcon = LinkOffIcon;
export const CenterMapIcon = MyLocationIcon;
export const SetCentroidIcon = AdjustIcon;
