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

import { FocusEvent, useCallback } from "react";

const PRESSED_BUTTON_SELECTOR = '[aria-pressed="true"]';
const KEYBOARD_FOCUS_SELECTOR = ":focus-visible";

type GroupFocusHandler = (event: FocusEvent<HTMLElement>) => void;

/**
 * MUI's ToggleButtonGroup gives its Tab stop to the first button, not the
 * pressed one. Pass this as the group's `onFocus`: keyboard focus that enters
 * the group from outside moves on to the pressed button, as in a radio group
 * (S-23). Mouse focus and arrow keys inside the group are left alone.
 */
export const useFocusPressedOnEntry = (): GroupFocusHandler =>
  useCallback((event) => {
    const group = event.currentTarget;
    const focused = event.target;
    const cameFromOutside = !group.contains(event.relatedTarget as Node | null);
    if (!cameFromOutside) return;
    if (!focused.matches(KEYBOARD_FOCUS_SELECTOR)) return;

    const pressed = group.querySelector<HTMLElement>(PRESSED_BUTTON_SELECTOR);
    if (!pressed || pressed === focused) return;
    pressed.focus();
  }, []);
