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

import { ComponentToggleProvider } from "@entur/react-component-toggle";
import { configureStore, UnknownAction } from "@reduxjs/toolkit";
import "@testing-library/jest-dom/vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import React from "react";
import { IntlProvider } from "react-intl";
import { Provider } from "react-redux";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as types from "../actions/Types";
import { MapLayersPanel } from "../components/modern/Map/controls/MapLayersPanel";
import {
  BASE_LAYER_SLOT_ID,
  overlaySlotId,
} from "../components/modern/Map/tile-sources/baseMapStyle";
import { MapTileLayers } from "../components/modern/Map/tile-sources/MapTileLayers";
import {
  Config,
  ConfigContext,
  MapConfig,
  TileLayer,
} from "../config/ConfigContext";
import enMessages from "../static/lang/en.json";

const nibToken = vi.hoisted(() => ({
  current: null as string | null,
  listeners: new Set<() => void>(),
}));
vi.mock("../ext/KartverketFlyFoto/hooks/useNibToken", async () => {
  const { useSyncExternalStore } = await import("react");
  const subscribe = (listener: () => void) => {
    nibToken.listeners.add(listener);
    return () => nibToken.listeners.delete(listener);
  };
  return {
    useNibToken: () => useSyncExternalStore(subscribe, () => nibToken.current),
  };
});

const receiveNibToken = (token: string) =>
  act(() => {
    nibToken.current = token;
    nibToken.listeners.forEach((listener) => listener());
  });

interface StubSourceProps {
  id: string;
  tiles: string[];
  scheme: string;
  children: React.ReactNode;
}

// Like react-map-gl's Source, the stub keeps the id it mounted with and
// throws if a later render passes another one
vi.mock("react-map-gl/maplibre", async () => {
  const { useState } = await import("react");
  return {
    Source: ({ id, tiles, scheme, children }: StubSourceProps) => {
      const [mountedId] = useState(id);
      if (id !== mountedId) throw new Error("source id changed");
      return (
        <div
          data-testid="source"
          data-id={id}
          data-tiles={tiles.join(" ")}
          data-scheme={scheme}
        >
          {children}
        </div>
      );
    },
    Layer: ({ beforeId }: { beforeId: string }) => (
      <div data-testid="layer" data-before={beforeId} />
    ),
  };
});

const STREETS: TileLayer = {
  name: "Streets",
  url: "//{s}.streets.test/{z}/{x}/{y}.png",
};
const TOPO: TileLayer = {
  name: "Topo",
  url: "https://topo.test/{z}/{x}/{y}.png",
  tms: true,
};
const FLYFOTO: TileLayer = {
  name: "Flyfoto",
  component: true,
  componentName: "KartverketFlyFoto",
};
const ROADS: TileLayer = { name: "Roads", url: "https://roads.test/{z}" };

const MAP_CONFIG: MapConfig = {
  baseLayers: [STREETS, TOPO, FLYFOTO],
  defaultBaseLayer: "Streets",
  overlays: [ROADS],
  center: [0, 0],
  zoom: 6,
};

interface UserState {
  activeBaselayer?: string;
  activeOverlays?: string[];
}

const userReducer = (state: UserState, action: UnknownAction): UserState => {
  if (action.type === types.CHANGED_ACTIVE_BASELAYER)
    return { ...state, activeBaselayer: action.payload as string };
  if (action.type === types.CHANGED_ACTIVE_OVERLAYS)
    return { ...state, activeOverlays: action.payload as string[] };
  return state;
};

// index.jsx passes config.featureFlags as it is, so a deployment without
// featureFlags gives the provider undefined, which its types don't allow
const NO_FEATURE_FLAGS = undefined as unknown as Record<string, boolean>;

const renderWithMap = (
  element: React.ReactElement,
  {
    user = {},
    mapConfig = MAP_CONFIG,
    flags = { KartverketFlyFoto: true },
  }: {
    user?: UserState;
    mapConfig?: MapConfig;
    /** `null`: the deployment has no featureFlags at all. */
    flags?: Record<string, boolean> | null;
  } = {},
) => {
  const store = configureStore({
    reducer: {
      user: (state: UserState = user, action) => userReducer(state, action),
    },
  });
  const config: Config = { mapConfig };
  render(
    <Provider store={store}>
      <IntlProvider locale="en" messages={enMessages}>
        <ComponentToggleProvider
          flags={flags ?? NO_FEATURE_FLAGS}
          importFn={() => Promise.reject(new Error("not used"))}
        >
          <ConfigContext.Provider value={config}>
            {element}
          </ConfigContext.Provider>
        </ComponentToggleProvider>
      </IntlProvider>
    </Provider>,
  );
  return store;
};

const sourceIds = () =>
  screen.queryAllByTestId("source").map((source) => source.dataset.id);

beforeEach(() => {
  nibToken.current = null;
  localStorage.clear();
});

describe("MapTileLayers", () => {
  it("draws the default base layer below the base slot", () => {
    renderWithMap(<MapTileLayers />);

    const [source] = screen.getAllByTestId("source");
    expect(source.dataset.id).toBe("base-layer:Streets");
    expect(source.dataset.tiles).toBe(
      "https://a.streets.test/{z}/{x}/{y}.png https://b.streets.test/{z}/{x}/{y}.png https://c.streets.test/{z}/{x}/{y}.png",
    );
    expect(screen.getByTestId("layer").dataset.before).toBe(BASE_LAYER_SLOT_ID);
  });

  it("draws the chosen base layer and overlays", () => {
    renderWithMap(<MapTileLayers />, {
      user: { activeBaselayer: "Topo", activeOverlays: ["Roads"] },
    });

    expect(sourceIds()).toEqual(["base-layer:Topo", "overlay:Roads"]);
    expect(screen.getAllByTestId("source")[0].dataset.scheme).toBe("tms");
    expect(screen.getAllByTestId("layer")[1].dataset.before).toBe(
      overlaySlotId("Roads"),
    );
  });

  it("loads a component layer from src/ext when its flag is on", async () => {
    nibToken.current = "secret token";
    renderWithMap(<MapTileLayers />, {
      user: { activeBaselayer: "Flyfoto" },
    });

    await waitFor(() => expect(sourceIds()).toEqual(["base-layer:Flyfoto"]));
    const [source] = screen.getAllByTestId("source");
    expect(source.dataset.tiles).toContain("?token=secret%20token");
  });

  it("draws the default base layer while Kartverket has no token", async () => {
    renderWithMap(<MapTileLayers />, {
      user: { activeBaselayer: "Flyfoto" },
    });

    // Let the lazy Kartverket chunk load, so this checks the component itself
    await act(() => import("../ext/KartverketFlyFoto/MaplibreLayer/index"));
    expect(sourceIds()).toEqual(["fallback-base-layer:Streets"]);
    expect(screen.getByTestId("layer").dataset.before).toBe(BASE_LAYER_SLOT_ID);
  });

  it("swaps the fallback for Kartverket when the token arrives", async () => {
    renderWithMap(<MapTileLayers />, {
      user: { activeBaselayer: "Flyfoto" },
    });
    await act(() => import("../ext/KartverketFlyFoto/MaplibreLayer/index"));
    expect(sourceIds()).toEqual(["fallback-base-layer:Streets"]);

    receiveNibToken("fresh token");

    expect(sourceIds()).toEqual(["base-layer:Flyfoto"]);
    expect(screen.getByTestId("source").dataset.tiles).toContain(
      "?token=fresh%20token",
    );
  });

  it("draws the default base layer for a base layer without a URL", () => {
    renderWithMap(<MapTileLayers />, {
      user: { activeBaselayer: "No URL" },
      mapConfig: {
        ...MAP_CONFIG,
        baseLayers: [...MAP_CONFIG.baseLayers, { name: "No URL" }],
      },
    });

    expect(sourceIds()).toEqual(["fallback-base-layer:Streets"]);
  });

  it("draws no fallback under a plain URL base layer", () => {
    renderWithMap(<MapTileLayers />, { user: { activeBaselayer: "Topo" } });

    expect(sourceIds()).toEqual(["base-layer:Topo"]);
  });

  it("falls back to the default base layer when the flag is off", () => {
    renderWithMap(<MapTileLayers />, {
      user: { activeBaselayer: "Flyfoto" },
      flags: {},
    });

    expect(sourceIds()).toEqual(["base-layer:Streets"]);
  });

  it("falls back to the default base layer when there are no feature flags", () => {
    renderWithMap(<MapTileLayers />, {
      user: { activeBaselayer: "Flyfoto" },
      flags: null,
    });

    expect(sourceIds()).toEqual(["base-layer:Streets"]);
  });
});

describe("MapLayersPanel", () => {
  it("lists base layers and overlays under headings", () => {
    renderWithMap(<MapLayersPanel />);

    expect(screen.getByText("Base map")).toBeInTheDocument();
    expect(screen.getByText("Overlays")).toBeInTheDocument();
    expect(screen.getByText("Flyfoto")).toBeInTheDocument();
    expect(screen.getByText("Roads")).toBeInTheDocument();
  });

  it("hides a component layer whose flag is off", () => {
    renderWithMap(<MapLayersPanel />, { flags: {} });

    expect(screen.queryByText("Flyfoto")).not.toBeInTheDocument();
  });

  it("hides component layers when there are no feature flags", () => {
    renderWithMap(<MapLayersPanel />, { flags: null });

    expect(screen.queryByText("Flyfoto")).not.toBeInTheDocument();
    expect(screen.getByText("Topo")).toBeInTheDocument();
  });

  it("shows no headings when no overlays are configured", () => {
    renderWithMap(<MapLayersPanel />, {
      mapConfig: { ...MAP_CONFIG, overlays: undefined },
    });

    expect(screen.queryByText("Base map")).not.toBeInTheDocument();
    expect(screen.queryByText("Overlays")).not.toBeInTheDocument();
  });

  it("switches the base layer", () => {
    const store = renderWithMap(<MapLayersPanel />);

    fireEvent.click(screen.getByText("Topo"));

    expect(store.getState().user.activeBaselayer).toBe("Topo");
  });

  it("toggles an overlay and keeps overlays the modern map can't show", () => {
    const store = renderWithMap(<MapLayersPanel />, {
      user: { activeOverlays: ["Legacy only"] },
    });

    fireEvent.click(screen.getByText("Roads"));
    expect(store.getState().user.activeOverlays).toEqual([
      "Legacy only",
      "Roads",
    ]);

    fireEvent.click(screen.getByText("Roads"));
    expect(store.getState().user.activeOverlays).toEqual(["Legacy only"]);
  });
});
