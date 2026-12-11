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
  BASE_LAYER_SLOT_ID,
  buildBaseMapStyle,
  overlaySlotId,
} from "../components/modern/Map/tile-sources/baseMapStyle";

const layerIds = (overlayNames: string[]) =>
  buildBaseMapStyle(overlayNames).layers.map((layer) => layer.id);

describe("buildBaseMapStyle", () => {
  it("puts the base slot first and one slot per overlay in config order", () => {
    expect(layerIds(["Roads", "Rail"])).toEqual([
      BASE_LAYER_SLOT_ID,
      overlaySlotId("Roads"),
      overlaySlotId("Rail"),
    ]);
  });

  it("has only the base slot when no overlays are configured", () => {
    expect(layerIds([])).toEqual([BASE_LAYER_SLOT_ID]);
  });

  it("makes one slot for an overlay name configured twice", () => {
    expect(layerIds(["Roads", "Roads"])).toEqual([
      BASE_LAYER_SLOT_ID,
      overlaySlotId("Roads"),
    ]);
  });

  it("keeps every slot hidden", () => {
    const { layers } = buildBaseMapStyle(["Roads"]);
    expect(layers.every((layer) => layer.layout?.visibility === "none")).toBe(
      true,
    );
  });
});
