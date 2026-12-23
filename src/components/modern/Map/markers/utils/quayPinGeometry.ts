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

/*
 * A quay pin is a round head with a point below it, drawn in a fixed viewBox
 * and scaled to the marker size. The head's outer edge (path + half the stroke)
 * fills the viewBox width, so the head is exactly as wide as the old circle
 * marker and the code label fits it the same way. The tip's outer edge (round
 * stroke join) touches the bottom of the viewBox, so a Marker anchored at
 * "bottom" puts the visible point on the quay's coordinate.
 */

export const PIN_VIEWBOX_WIDTH = 32;
export const PIN_VIEWBOX_HEIGHT = 44;
export const PIN_STROKE_WIDTH = 3;
/** Extra stroke drawn behind the pin as the focus ring, on each side. */
export const PIN_FOCUS_RING_WIDTH = 2;

const HALF_STROKE = PIN_STROKE_WIDTH / 2;
const HEAD_CENTER_X = PIN_VIEWBOX_WIDTH / 2;
const HEAD_CENTER_Y = PIN_VIEWBOX_WIDTH / 2;
const HEAD_RADIUS = PIN_VIEWBOX_WIDTH / 2 - HALF_STROKE;
const TIP_Y = PIN_VIEWBOX_HEIGHT - HALF_STROKE;

/** Where the tip's tangent lines meet the head circle, left and right. */
const headTangentPoints = (): { left: string; right: string } => {
  const tipDistance = TIP_Y - HEAD_CENTER_Y;
  const cosine = HEAD_RADIUS / tipDistance;
  const sine = Math.sqrt(1 - cosine * cosine);
  const offsetX = HEAD_RADIUS * sine;
  const y = HEAD_CENTER_Y + HEAD_RADIUS * cosine;
  return {
    left: `${HEAD_CENTER_X - offsetX} ${y}`,
    right: `${HEAD_CENTER_X + offsetX} ${y}`,
  };
};

/** SVG path for the pin outline: tip → left tangent → over the top → right tangent. */
export const buildQuayPinPath = (): string => {
  const { left, right } = headTangentPoints();
  return `M ${HEAD_CENTER_X} ${TIP_Y} L ${left} A ${HEAD_RADIUS} ${HEAD_RADIUS} 0 1 1 ${right} Z`;
};

/** On-screen pin size for a marker scale. The head is a `width` × `width` square at the top. */
export const getQuayPinSize = (
  baseWidth: number,
  scale: number,
): { width: number; height: number } => {
  const width = Math.round(baseWidth * scale);
  return {
    width,
    height: Math.round((width * PIN_VIEWBOX_HEIGHT) / PIN_VIEWBOX_WIDTH),
  };
};
