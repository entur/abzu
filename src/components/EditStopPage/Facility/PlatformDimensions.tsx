import TextField from "@mui/material/TextField";
import { UnknownAction } from "@reduxjs/toolkit";
import { useIntl } from "react-intl";
import { useDispatch } from "react-redux";
import facilityActions from "../../../actions/FacilityActions";
import { getIn } from "../../../utils";
import { FacilityTabItemProps } from "./types";

const DIMENSIONS = [
  { property: "platformHeight", labelId: "platformHeight" },
  { property: "length", labelId: "platformLength" },
  { property: "width", labelId: "platformWidth" },
];

/** Tiamat stores two decimals, i.e. whole centimetres. */
const STEP_IN_METRES = 0.01;

/**
 * Platform height, length and width in metres; quay level only, hence "index".
 * An emptied field is stored as no value.
 */
const PlatformDimensions = ({
  entity,
  disabled,
  index,
}: FacilityTabItemProps) => {
  const { formatMessage } = useIntl();
  const dispatch = useDispatch();

  const handleChange = (property: string, value: string) => {
    dispatch(
      facilityActions.updateQuayPhysicalProperty(
        property,
        value === "" ? null : Math.max(0, Number(value)),
        index,
      ) as unknown as UnknownAction,
    );
  };

  return (
    <div style={{ display: "flex", gap: 10 }}>
      {DIMENSIONS.map(({ property, labelId }) => (
        <TextField
          key={property}
          label={formatMessage({ id: labelId })}
          type="number"
          variant="standard"
          value={getIn(entity, [property], null) ?? ""}
          disabled={disabled}
          slotProps={{ htmlInput: { min: 0, step: STEP_IN_METRES } }}
          onChange={(event) => handleChange(property, event.target.value)}
        />
      ))}
    </div>
  );
};

export default PlatformDimensions;
