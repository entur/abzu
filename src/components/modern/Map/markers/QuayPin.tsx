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

import { Box, useTheme } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { ElementStatusMapBadge } from "../../Shared/ElementStatus";
import { QuayMarkerLabel } from "./QuayMarkerLabel";
import {
  buildQuayPinPath,
  getQuayPinSize,
  PIN_FOCUS_RING_WIDTH,
  PIN_STROKE_WIDTH,
  PIN_VIEWBOX_HEIGHT,
  PIN_VIEWBOX_WIDTH,
} from "./utils/quayPinGeometry";

const PIN_PATH = buildQuayPinPath();
const FOCUS_RING_OPACITY = 0.5;
const PIN_SHADOW = "drop-shadow(0 2px 2px rgba(0,0,0,0.35))";

/** filled: a quay of the stop being edited. outlined: a neighbour stop's quay. */
export type QuayPinVariant = "filled" | "outlined";

interface QuayPinProps {
  label: string;
  /** Head width in px before zoom scaling. */
  baseWidth: number;
  labelFontRem: number;
  scale: number;
  variant: QuayPinVariant;
  focused?: boolean;
  showPendingBadge?: boolean;
}

/**
 * A quay drawn as a map pin: the code sits in the round head and the point
 * marks the quay's exact position. Render it in a Marker with
 * `anchor="bottom"`, so the tip lands on the coordinate.
 */
export const QuayPin = ({
  label,
  baseWidth,
  labelFontRem,
  scale,
  variant,
  focused = false,
  showPendingBadge = false,
}: QuayPinProps) => {
  const { palette } = useTheme();
  const { width, height } = getQuayPinSize(baseWidth, scale);
  const isFilled = variant === "filled";
  const fill = isFilled ? palette.warning.main : palette.background.paper;
  const stroke = isFilled ? palette.warning.contrastText : palette.warning.main;

  return (
    <Box sx={{ position: "relative", width, height }}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${PIN_VIEWBOX_WIDTH} ${PIN_VIEWBOX_HEIGHT}`}
        style={{ display: "block", overflow: "visible", filter: PIN_SHADOW }}
      >
        {focused && (
          <path
            d={PIN_PATH}
            fill="none"
            stroke={alpha(palette.warning.main, FOCUS_RING_OPACITY)}
            strokeWidth={PIN_STROKE_WIDTH + 2 * PIN_FOCUS_RING_WIDTH}
            strokeLinejoin="round"
          />
        )}
        <path
          d={PIN_PATH}
          fill={fill}
          stroke={stroke}
          strokeWidth={PIN_STROKE_WIDTH}
          strokeLinejoin="round"
        />
      </svg>
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          width,
          height: width,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <QuayMarkerLabel
          label={label}
          baseFontRem={labelFontRem}
          scale={scale}
          color={isFilled ? "warning.contrastText" : "warning.main"}
        />
        <ElementStatusMapBadge visible={showPendingBadge} scale={scale} />
      </Box>
    </Box>
  );
};
