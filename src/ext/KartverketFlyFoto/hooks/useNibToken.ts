import Axios from "axios";
import { useContext, useEffect, useState } from "react";
import { ConfigContext } from "../../../config/ConfigContext";

const INTERVAL_IN_MS = 60000;
const REFRESH_MARGIN_MS = 30 * 60 * 1000;

interface NibToken {
  token: string;
  expires: number;
}

// Shared by every map layer using the token, and kept across remounts, so
// switching to the layer again doesn't wait for a new token
let cachedNibToken: NibToken | null = null;
let pendingNibToken: Promise<NibToken> | null = null;

const usableToken = (): string | null =>
  cachedNibToken && cachedNibToken.expires > Date.now()
    ? cachedNibToken.token
    : null;

const needsRefresh = (): boolean =>
  !cachedNibToken || cachedNibToken.expires <= Date.now() + REFRESH_MARGIN_MS;

/** One request at a time, however many layers ask for the token. */
const requestNibToken = (endpoint: string): Promise<NibToken> => {
  pendingNibToken ??= Axios.get(endpoint)
    .then(({ data }): NibToken => {
      cachedNibToken = { token: data.token, expires: data.expires };
      return cachedNibToken;
    })
    .finally(() => {
      pendingNibToken = null;
    });
  return pendingNibToken;
};

export const useNibToken = () => {
  const [token, setToken] = useState<string | null>(usableToken);

  const config = useContext(ConfigContext);

  useEffect(() => {
    const fetchToken = async () => {
      if (!needsRefresh()) {
        setToken(cachedNibToken!.token);
        return;
      }
      try {
        const { token: freshToken } = await requestNibToken(
          config.baatTokenProxyEndpoint!,
        );
        setToken(freshToken);
      } catch (err) {
        console.warn(
          "Failed to get NIB token, ortofoto layer will not work",
          err,
        );
      }
    };

    fetchToken();
    const interval = setInterval(fetchToken, INTERVAL_IN_MS);
    return () => clearInterval(interval);
  }, [config.baatTokenProxyEndpoint]);

  return token;
};
