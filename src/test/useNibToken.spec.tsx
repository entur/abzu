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

import { renderHook, waitFor } from "@testing-library/react";
import Axios from "axios";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ConfigContext } from "../config/ConfigContext";

vi.mock("axios", () => ({ default: { get: vi.fn() } }));
const getToken = vi.mocked(Axios.get);

const ENDPOINT = "https://token.test/token";
const HOUR_IN_MS = 60 * 60 * 1000;
const TEN_MINUTES_IN_MS = 10 * 60 * 1000;

const respondWith = (token: string, expiresInMs: number) =>
  getToken.mockResolvedValueOnce({
    data: { token, expires: Date.now() + expiresInMs },
  });

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <ConfigContext.Provider value={{ baatTokenProxyEndpoint: ENDPOINT }}>
    {children}
  </ConfigContext.Provider>
);

// The token cache is module state: load a fresh module for every test
const loadUseNibToken = async () =>
  (await import("../ext/KartverketFlyFoto/hooks/useNibToken")).useNibToken;

beforeEach(() => {
  vi.resetModules();
  getToken.mockReset();
});

describe("useNibToken", () => {
  it("gives a layer mounted later the token at once, without a request", async () => {
    const useNibToken = await loadUseNibToken();
    respondWith("token-one", HOUR_IN_MS);
    const first = renderHook(() => useNibToken(), { wrapper });
    await waitFor(() => expect(first.result.current).toBe("token-one"));
    first.unmount();

    const second = renderHook(() => useNibToken(), { wrapper });

    expect(second.result.current).toBe("token-one");
    expect(getToken).toHaveBeenCalledTimes(1);
  });

  it("makes one request for layers mounted at the same time", async () => {
    const useNibToken = await loadUseNibToken();
    respondWith("token-one", HOUR_IN_MS);

    const base = renderHook(() => useNibToken(), { wrapper });
    const overlay = renderHook(() => useNibToken(), { wrapper });

    await waitFor(() => expect(base.result.current).toBe("token-one"));
    await waitFor(() => expect(overlay.result.current).toBe("token-one"));
    expect(getToken).toHaveBeenCalledTimes(1);
  });

  it("uses a token close to expiry while it fetches a new one", async () => {
    const useNibToken = await loadUseNibToken();
    respondWith("token-one", TEN_MINUTES_IN_MS);
    const first = renderHook(() => useNibToken(), { wrapper });
    await waitFor(() => expect(first.result.current).toBe("token-one"));
    first.unmount();
    respondWith("token-two", HOUR_IN_MS);

    const second = renderHook(() => useNibToken(), { wrapper });

    expect(second.result.current).toBe("token-one");
    await waitFor(() => expect(second.result.current).toBe("token-two"));
    expect(getToken).toHaveBeenCalledTimes(2);
  });

  it("doesn't give out an expired token", async () => {
    const useNibToken = await loadUseNibToken();
    respondWith("expired", -1);
    const first = renderHook(() => useNibToken(), { wrapper });
    await waitFor(() => expect(getToken).toHaveBeenCalledTimes(1));
    first.unmount();
    getToken.mockReturnValueOnce(new Promise(() => undefined));

    const second = renderHook(() => useNibToken(), { wrapper });

    expect(second.result.current).toBeNull();
  });
});
