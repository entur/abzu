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

import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { Suspense } from "react";
import { describe, expect, it, vi } from "vitest";
import { getMaplibreTileLayer } from "../components/modern/Map/tile-sources/componentTileLayers";

// The layer's chunk can't be downloaded, e.g. it was removed by a deploy
vi.mock("../ext/KartverketFlyFoto/MaplibreLayer/index.ts", () => {
  throw new Error("Failed to fetch dynamically imported module");
});

describe("getMaplibreTileLayer", () => {
  it("shows the fallback when the layer's code fails to load", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const KartverketLayer = getMaplibreTileLayer("KartverketFlyFoto")!;

    render(
      <Suspense fallback={<div data-testid="loading" />}>
        <KartverketLayer
          layer={{ name: "Flyfoto", component: true }}
          layerId="base-layer:Flyfoto"
          beforeId="base-layer-slot"
          fallback={<div data-testid="fallback" />}
        />
      </Suspense>,
    );

    expect(await screen.findByTestId("fallback")).toBeInTheDocument();
    expect(console.warn).toHaveBeenCalledWith(
      "Couldn't load the KartverketFlyFoto map layer",
      expect.any(Error),
    );
  });
});
