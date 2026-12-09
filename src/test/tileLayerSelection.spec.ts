import { describe, expect, it } from "vitest";
import {
  getMaplibreTileLayer,
  hasMaplibreTileLayer,
} from "../components/modern/Map/tile-sources/componentTileLayers";
import {
  rasterSourceFromTileLayer,
  tileUrlsFromTemplate,
} from "../components/modern/Map/tile-sources/rasterSourceFromTileLayer";
import {
  resolveActiveTileLayers,
  selectAvailableTileLayers,
} from "../components/modern/Map/tile-sources/tileLayerSelection";
import { MapConfig, TileLayer } from "../config/ConfigContext";
import { defaultOSMTileLayer } from "../config/mapDefaults";

const URL_LAYER: TileLayer = { name: "Streets", url: "https://t/{z}/{x}/{y}" };
const PORTED_LAYER: TileLayer = {
  name: "Photo",
  component: true,
  componentName: "Ported",
};
const UNPORTED_LAYER: TileLayer = {
  name: "Legacy only",
  component: true,
  componentName: "Unported",
};
const URL_OVERLAY: TileLayer = { name: "Roads", url: "https://r/{z}/{x}/{y}" };

const MAP_CONFIG: MapConfig = {
  baseLayers: [URL_LAYER, PORTED_LAYER, UNPORTED_LAYER],
  defaultBaseLayer: "Photo",
  overlays: [URL_OVERLAY, PORTED_LAYER],
  center: [0, 0],
  zoom: 6,
};

const allFlagsOn = () => true;
const isPorted = (name: string) => name === "Ported";

describe("selectAvailableTileLayers", () => {
  it("keeps URL layers and ported component layers whose flag is on", () => {
    const available = selectAvailableTileLayers(
      MAP_CONFIG,
      allFlagsOn,
      isPorted,
    );

    expect(available.baseLayers).toEqual([URL_LAYER, PORTED_LAYER]);
    expect(available.overlays).toEqual([URL_OVERLAY, PORTED_LAYER]);
  });

  it("leaves out a component layer whose flag is off", () => {
    const available = selectAvailableTileLayers(
      MAP_CONFIG,
      () => false,
      isPorted,
    );

    expect(available.baseLayers).toEqual([URL_LAYER]);
    expect(available.overlays).toEqual([URL_OVERLAY]);
  });

  it("falls back to OpenStreetMap when no base layer is available", () => {
    const available = selectAvailableTileLayers(
      { ...MAP_CONFIG, baseLayers: [UNPORTED_LAYER] },
      allFlagsOn,
      isPorted,
    );

    expect(available.baseLayers).toEqual([defaultOSMTileLayer]);
  });

  it("works without a map config", () => {
    const available = selectAvailableTileLayers(
      undefined,
      allFlagsOn,
      isPorted,
    );

    expect(available).toEqual({
      baseLayers: [defaultOSMTileLayer],
      overlays: [],
    });
  });
});

describe("resolveActiveTileLayers", () => {
  const available = {
    baseLayers: [URL_LAYER, PORTED_LAYER],
    overlays: [URL_OVERLAY, PORTED_LAYER],
  };

  it("uses the chosen base layer when it is available", () => {
    const { activeBaseLayer } = resolveActiveTileLayers(
      available,
      "Photo",
      "Streets",
      [],
    );
    expect(activeBaseLayer).toBe(URL_LAYER);
  });

  it("falls back to the default, then the first base layer", () => {
    expect(
      resolveActiveTileLayers(available, "Photo", "Legacy only", [])
        .activeBaseLayer,
    ).toBe(PORTED_LAYER);
    expect(
      resolveActiveTileLayers(available, undefined, undefined, [])
        .activeBaseLayer,
    ).toBe(URL_LAYER);
  });

  it("keeps only the chosen overlays that are available", () => {
    const { activeOverlays } = resolveActiveTileLayers(
      available,
      undefined,
      undefined,
      ["Roads", "Legacy only"],
    );
    expect(activeOverlays).toEqual([URL_OVERLAY]);
  });

  it("falls back to the default base layer when it is a URL layer", () => {
    const streetsAsDefault = {
      ...available,
      baseLayers: [PORTED_LAYER, URL_LAYER],
    };
    expect(
      resolveActiveTileLayers(streetsAsDefault, "Streets", "Photo", [])
        .fallbackBaseLayer,
    ).toBe(URL_LAYER);
  });

  it("falls back to the first URL base layer when the default is a component", () => {
    expect(
      resolveActiveTileLayers(available, "Photo", "Photo", [])
        .fallbackBaseLayer,
    ).toBe(URL_LAYER);
  });

  it("falls back to OpenStreetMap when there is no URL base layer", () => {
    const onlyComponents = { ...available, baseLayers: [PORTED_LAYER] };
    expect(
      resolveActiveTileLayers(onlyComponents, "Photo", "Photo", [])
        .fallbackBaseLayer,
    ).toBe(defaultOSMTileLayer);
  });
});

describe("rasterSourceFromTileLayer", () => {
  it("expands Leaflet subdomains and protocol-relative URLs", () => {
    expect(tileUrlsFromTemplate("//{s}.tile.osm.org/{z}/{x}/{y}.png")).toEqual([
      "https://a.tile.osm.org/{z}/{x}/{y}.png",
      "https://b.tile.osm.org/{z}/{x}/{y}.png",
      "https://c.tile.osm.org/{z}/{x}/{y}.png",
    ]);
  });

  it("reads tms, zoom and attribution from the config", () => {
    const source = rasterSourceFromTileLayer({
      ...URL_LAYER,
      tms: true,
      maxZoom: 20,
      maxNativeZoom: 16,
      attribution: '&copy; <a href="https://x">Source</a>',
    });

    expect(source).toMatchObject({
      tiles: [URL_LAYER.url],
      scheme: "tms",
      maxzoom: 16,
      attribution: "© Source",
    });
  });

  it("uses the tiles a layer passes in", () => {
    const source = rasterSourceFromTileLayer(PORTED_LAYER, ["https/x?token"]);
    expect(source.tiles).toEqual(["https/x?token"]);
    expect(source.scheme).toBe("xyz");
  });
});

describe("componentTileLayers", () => {
  it("finds the MapLibre layers in src/ext", () => {
    expect(hasMaplibreTileLayer("KartverketFlyFoto")).toBe(true);
    expect(getMaplibreTileLayer("KartverketFlyFoto")).toBeDefined();
  });

  it("reports a component layer without a MapLibre version as missing", () => {
    expect(hasMaplibreTileLayer("AuthenticatedTileLayer")).toBe(false);
  });
});
