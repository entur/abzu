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

import { renderHook } from "@testing-library/react";
import type { FocusEvent } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { useFocusPressedOnEntry } from "../components/modern/Shared/hooks/useFocusPressedOnEntry";

interface Fixture {
  outside: HTMLButtonElement;
  group: HTMLDivElement;
  first: HTMLButtonElement;
  pressed: HTMLButtonElement;
}

const button = (label: string, isPressed = false): HTMLButtonElement => {
  const element = document.createElement("button");
  element.textContent = label;
  element.setAttribute("aria-pressed", String(isPressed));
  return element;
};

const buildFixture = (withPressed = true): Fixture => {
  const outside = button("Before");
  const group = document.createElement("div");
  const first = button("Small");
  const pressed = button("Medium", withPressed);
  group.append(first, pressed, button("Large"));
  document.body.append(outside, group);
  return { outside, group, first, pressed };
};

/** jsdom can't tell keyboard from mouse focus, so `:focus-visible` is set per test. */
const setFocusVisible = (element: HTMLElement, isVisible: boolean) =>
  vi
    .spyOn(element, "matches")
    .mockImplementation((selector) =>
      selector === ":focus-visible" ? isVisible : false,
    );

const enterGroup = (
  { group }: Fixture,
  target: HTMLElement,
  relatedTarget: HTMLElement | null,
) => {
  const { result } = renderHook(() => useFocusPressedOnEntry());
  target.focus();
  result.current({
    currentTarget: group,
    target,
    relatedTarget,
  } as unknown as FocusEvent<HTMLElement>);
};

describe("useFocusPressedOnEntry (S-23)", () => {
  let fixture: Fixture;

  beforeEach(() => {
    fixture = buildFixture();
  });

  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  test("Tab into the group moves focus to the pressed choice", () => {
    setFocusVisible(fixture.first, true);
    enterGroup(fixture, fixture.first, fixture.outside);
    expect(document.activeElement).toBe(fixture.pressed);
  });

  test("Tab in from the start of the page (no previous element) also moves", () => {
    setFocusVisible(fixture.first, true);
    enterGroup(fixture, fixture.first, null);
    expect(document.activeElement).toBe(fixture.pressed);
  });

  test("moving between choices inside the group is left alone", () => {
    setFocusVisible(fixture.first, true);
    enterGroup(fixture, fixture.first, fixture.pressed);
    expect(document.activeElement).toBe(fixture.first);
  });

  test("a mouse click on a choice keeps focus on it", () => {
    setFocusVisible(fixture.first, false);
    enterGroup(fixture, fixture.first, fixture.outside);
    expect(document.activeElement).toBe(fixture.first);
  });

  test("landing on the pressed choice itself needs no move", () => {
    setFocusVisible(fixture.pressed, true);
    enterGroup(fixture, fixture.pressed, fixture.outside);
    expect(document.activeElement).toBe(fixture.pressed);
  });

  test("a group with nothing pressed keeps focus where it landed", () => {
    document.body.replaceChildren();
    fixture = buildFixture(false);
    setFocusVisible(fixture.first, true);
    enterGroup(fixture, fixture.first, fixture.outside);
    expect(document.activeElement).toBe(fixture.first);
  });
});
