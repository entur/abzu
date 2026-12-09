# Document feature togglable components in Abzu

- [SVVStreetViewLink](SVVStreetViewLink/README.md): A link-icon for Statens Vegvesen StreetView

## Map layers in the modern UI

A tile layer in `mapConfig.baseLayers` or `mapConfig.overlays` is either a
plain URL layer or a component layer:

```json
{ "name": "Ortofoto", "url": "https://…/{z}/{x}/{y}.png", "tms": false }
{ "name": "Ortofoto", "component": true, "componentName": "MyLayer" }
```

The modern map draws plain URL layers by itself, as base layers or overlays.

A component layer needs code of its own. The legacy (Leaflet) map loads
`src/ext/<componentName>/index.ts`. The modern (MapLibre) map loads
`src/ext/<componentName>/MaplibreLayer/index.ts`. Each map loads the layer
only when the deployment's feature flag `<componentName>` is `true`. A layer
with no `MaplibreLayer/` folder is left out of the modern map's layer panel,
so it doesn't appear there until it is ported.

To port a component layer to the modern map:

1. Add `src/ext/<componentName>/MaplibreLayer/index.ts` with a default export:
   a React component that takes `MaplibreTileLayerProps`
   (`src/components/modern/Map/tile-sources/tileLayerContract.ts`).
2. Render the layer with `RasterTileLayer`, passing on `layerId` and
   `beforeId`, and build its source with `rasterSourceFromTileLayer`, which
   reads `tms`, `maxZoom`, `maxNativeZoom` and `attribution` from the config.
3. Return the `fallback` prop until the layer can be drawn, e.g. while a
   token loads or the user isn't logged in. For a base layer it is the
   deployment's default plain base layer, so the map isn't left blank; for an
   overlay it is nothing. The map also shows it while the layer's code
   downloads.

The same component is used whether the layer is configured as a base layer
or an overlay. See `KartverketFlyFoto/MaplibreLayer/` for an example.

Tiles that need an `Authorization` header can't be loaded through a plain
tile URL. Register a custom protocol with MapLibre's `addProtocol` from the
layer and fetch the tile there with the header.
