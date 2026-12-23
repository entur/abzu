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

import { describe, expect, it } from "vitest";
import {
  buildQuayPinPath,
  getQuayPinSize,
  PIN_STROKE_WIDTH,
  PIN_VIEWBOX_HEIGHT,
  PIN_VIEWBOX_WIDTH,
} from "../components/modern/Map/markers/utils/quayPinGeometry";

const QUAY_HEAD_WIDTH = 32;

describe("quay pin geometry", () => {
  it("builds a path with only finite numbers", () => {
    const numbers = buildQuayPinPath().match(/-?\d+(\.\d+)?|NaN|Infinity/g);
    expect(numbers).not.toBeNull();
    numbers!.forEach((value) =>
      expect(Number.isFinite(Number(value))).toBe(true),
    );
  });

  it("starts at the tip, whose round stroke edge touches the viewBox bottom", () => {
    const tipY = PIN_VIEWBOX_HEIGHT - PIN_STROKE_WIDTH / 2;
    expect(buildQuayPinPath()).toMatch(
      new RegExp(`^M ${PIN_VIEWBOX_WIDTH / 2} ${tipY} L `),
    );
  });

  it("keeps the head as wide as the old circle marker", () => {
    expect(getQuayPinSize(QUAY_HEAD_WIDTH, 1)).toEqual({
      width: QUAY_HEAD_WIDTH,
      height: PIN_VIEWBOX_HEIGHT,
    });
  });

  it("scales width and height together", () => {
    const { width, height } = getQuayPinSize(QUAY_HEAD_WIDTH, 0.5);
    expect(width).toBe(16);
    expect(height).toBe(22);
  });
});
