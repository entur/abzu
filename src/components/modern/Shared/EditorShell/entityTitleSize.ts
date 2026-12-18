/*
 *  Licensed under the EUPL, Version 1.2 or – as soon they will be approved by
 * the European Commission - subsequent versions of the EUPL (the "Licence");
 * You may not use this work except in compliance with the Licence.
 * You may obtain a copy of the Licence at:
 *
 *   https://joinup.ec.europa.eu/software/page/eupl
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the Licence is distributed on an "AS IS" basis,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the Licence for the specific language governing permissions and
 * limitations under the Licence. */

const TITLE_FONT_SIZE_SHORT = "1.5rem";
const TITLE_FONT_SIZE_MEDIUM = "1.3rem";
const TITLE_FONT_SIZE_LONG = "1.1rem";
const TITLE_FONT_SIZE_XLONG = "1rem";
const TITLE_LENGTH_THRESHOLD_SHORT = 20;
const TITLE_LENGTH_THRESHOLD_MEDIUM = 26;
const TITLE_LENGTH_THRESHOLD_LONG = 32;

/** A longer name gets a smaller font, so more of it fits on the line. */
export const entityTitleFontSize = (titleLength: number): string => {
  if (titleLength <= TITLE_LENGTH_THRESHOLD_SHORT) return TITLE_FONT_SIZE_SHORT;
  if (titleLength <= TITLE_LENGTH_THRESHOLD_MEDIUM) {
    return TITLE_FONT_SIZE_MEDIUM;
  }
  if (titleLength <= TITLE_LENGTH_THRESHOLD_LONG) return TITLE_FONT_SIZE_LONG;
  return TITLE_FONT_SIZE_XLONG;
};

/** A long name stays on one line and ellipsises rather than wrapping. */
export const shouldTitleEllipsise = (titleLength: number): boolean =>
  titleLength > TITLE_LENGTH_THRESHOLD_MEDIUM;
