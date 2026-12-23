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

/**
 * How much of a collapsed desktop drawer stays on screen: the drawer slides up
 * by its own height less this, so its edge sits under the minimized bar.
 */
export const MINIMIZED_BAR_HEIGHT = 65;

/** The drawer's own slide; MUI's transition is switched off in its favour. */
export const DRAWER_SLIDE_TRANSITION =
  "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)";

const SHOWN = "translateY(0)";
const HIDDEN_BELOW = "translateY(100%)";
const HIDDEN_ABOVE = `translateY(calc(-100% + ${MINIMIZED_BAR_HEIGHT}px))`;

/**
 * Where the drawer sits: on a phone it drops below the screen, on a desktop it
 * slides up behind the minimized bar.
 */
export const drawerTransform = (isOpen: boolean, isMobile: boolean): string => {
  if (isOpen) return SHOWN;
  return isMobile ? HIDDEN_BELOW : HIDDEN_ABOVE;
};
