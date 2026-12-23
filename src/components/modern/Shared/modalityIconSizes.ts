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

/**
 * The three sizes a modality icon comes in (C6): large in an editor header,
 * medium in rows, selects, menus and dialogs, small inline in text.
 */
export const MODALITY_ICON_SIZE = {
  large: 32,
  medium: 20,
  small: 14,
} as const;

export type ModalityIconSize = keyof typeof MODALITY_ICON_SIZE;

/** `svgStyle` for `ModalityIconImg` at one of the three sizes. */
export const modalityIconStyle = (size: ModalityIconSize) => ({
  width: MODALITY_ICON_SIZE[size],
  height: MODALITY_ICON_SIZE[size],
});
