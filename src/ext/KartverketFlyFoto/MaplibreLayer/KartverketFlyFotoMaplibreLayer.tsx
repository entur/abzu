import { RasterTileLayer } from "../../../components/modern/Map/tile-sources/RasterTileLayer";
import { rasterSourceFromTileLayer } from "../../../components/modern/Map/tile-sources/rasterSourceFromTileLayer";
import { MaplibreTileLayerProps } from "../../../components/modern/Map/tile-sources/tileLayerContract";
import { useNibToken } from "../hooks/useNibToken";

const NIB_TILE_URL =
  "https://tilecache.norgeibilder.no/arcgis/rest/services/Nibcache_web_mercator_v2/MapServer/tile/{z}/{y}/{x}";
const NIB_ATTRIBUTION = "© Kartverket - Norge i bilder";

/** Kartverket's aerial photos (Norge i bilder) for the modern map. */
export const KartverketFlyFotoMaplibreLayer = ({
  layer,
  layerId,
  beforeId,
  fallback,
}: MaplibreTileLayerProps) => {
  const token = useNibToken();
  if (!token) return fallback;

  const tileUrl = `${NIB_TILE_URL}?token=${encodeURIComponent(token)}`;
  return (
    <RasterTileLayer
      layerId={layerId}
      beforeId={beforeId}
      source={rasterSourceFromTileLayer(
        { attribution: NIB_ATTRIBUTION, ...layer },
        [tileUrl],
      )}
    />
  );
};
