import RoofingIcon from "@mui/icons-material/Roofing";
import { UnknownAction } from "@reduxjs/toolkit";
import { useDispatch } from "react-redux";
import facilityActions from "../../../actions/FacilityActions";
import { CoveredEnum } from "../../../models/Covered";
import { getIn } from "../../../utils";
import FeaturePopoverMenu from "../PlaceFeatures/FeaturePopoverMenu";
import {
  FeaturePopoverMenuDefaults,
  FeaturePopoverMenuOption,
  iconColorStates,
} from "../PlaceFeatures/types";
import { FacilityTabItem, FacilityTabItemProps } from "./types";

type CoveredValue = CoveredEnum | FeaturePopoverMenuDefaults.UNKNOWN;

const popupMenuOptions: FeaturePopoverMenuOption<CoveredValue>[] = [
  ...Object.values(CoveredEnum).map((value) => ({
    value,
    icon: <RoofingIcon />,
    color: iconColorStates.TRUE,
  })),
  {
    value: FeaturePopoverMenuDefaults.UNKNOWN,
    icon: <RoofingIcon />,
    color: iconColorStates.UNKNOWN,
  },
];

/**
 * Whether a quay is indoors, outdoors or covered; quay level only, hence "index".
 * "Unknown" is stored as no value, because the NeTEx Nordic profile leaves it out.
 */
const Covered = ({ entity, disabled, index }: FacilityTabItemProps) => {
  const dispatch = useDispatch();
  const covered: CoveredValue =
    getIn(entity, ["covered"], null) ?? FeaturePopoverMenuDefaults.UNKNOWN;

  const handleChange = (newValue: CoveredValue) => {
    dispatch(
      facilityActions.updateQuayPhysicalProperty(
        "covered",
        newValue === FeaturePopoverMenuDefaults.UNKNOWN ? null : newValue,
        index,
      ) as unknown as UnknownAction,
    );
  };

  return (
    <FeaturePopoverMenu
      featureName={FacilityTabItem.COVERED}
      options={popupMenuOptions}
      disabled={disabled}
      handleChange={handleChange}
      selectedValue={covered}
    />
  );
};

export default Covered;
