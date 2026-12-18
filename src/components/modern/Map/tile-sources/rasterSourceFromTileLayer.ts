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

import type { RasterSourceSpecification } from "maplibre-gl";
import { TileLayer } from "../../../../config/ConfigContext";

const TILE_SIZE = 256;
const DEFAULT_MAX_NATIVE_ZOOM = 19;
const SUBDOMAIN_PLACEHOLDER = "{s}";
// OSM and most public tile servers use subdomains a, b, c
const SUBDOMAINS = ["a", "b", "c"];
const PROTOCOL_RELATIVE_PREFIX = /^\/\//;

/**
 * Turns a Leaflet-style tile URL from the config into MapLibre tile URLs:
 * a protocol-relative URL gets https, and the `{s}` subdomain placeholder,
 * which MapLibre doesn't support, becomes one URL per subdomain.
 */
export const tileUrlsFromTemplate = (urlTemplate: string): string[] => {
  const url = urlTemplate.replace(PROTOCOL_RELATIVE_PREFIX, "https://");
  if (!url.includes(SUBDOMAIN_PLACEHOLDER)) return [url];
  return SUBDOMAINS.map((subdomain) =>
    url.replace(SUBDOMAIN_PLACEHOLDER, subdomain),
  );
};

/** The plain text of an HTML attribution, e.g. "&copy; <a>OSM</a>" → "© OSM". */
const textOfHtml = (html: string): string =>
  new DOMParser().parseFromString(html, "text/html").body.textContent ?? "";

/**
 * The MapLibre raster source for a configured tile layer. Pass `tiles` when
 * the layer builds its own URLs (e.g. with a token); otherwise they come from
 * the layer's `url`.
 */
export const rasterSourceFromTileLayer = (
  layer: TileLayer,
  tiles?: string[],
): RasterSourceSpecification => ({
  type: "raster",
  tiles: tiles ?? (layer.url ? tileUrlsFromTemplate(layer.url) : []),
  tileSize: TILE_SIZE,
  scheme: layer.tms ? "tms" : "xyz",
  attribution: textOfHtml(layer.attribution ?? ""),
  maxzoom: layer.maxNativeZoom ?? layer.maxZoom ?? DEFAULT_MAX_NATIVE_ZOOM,
});
