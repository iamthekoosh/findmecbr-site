// The small map under Where on a place page. MapLibre (open source, BSD licence) draws OpenStreetMap
// data from OpenFreeMap, which is free and needs no key. Loaded only when the map is about to scroll
// into view, so pages stay light for people who never get that far.
import { Map as MapView, Marker, setWorkerUrl } from 'maplibre-gl';
// The map's own styles, added only when a map is drawn, so other pages don't load them.
import cssUrl from 'maplibre-gl/dist/maplibre-gl.css?url';
// MapLibre draws in a background worker. Vite bundles it as its own file, with what it imports.
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';

setWorkerUrl(workerUrl);

const STYLE = 'https://tiles.openfreemap.org/styles/liberty';

export function drawMap(el) {
  if (!document.querySelector('link[data-map-css]')) {
    const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: cssUrl });
    link.dataset.mapCss = '';
    document.head.append(link);
  }
  const lat = Number(el.dataset.lat), lng = Number(el.dataset.lng);
  const brand = getComputedStyle(document.documentElement).getPropertyValue('--color-brand').trim() || '#1f5f4a';
  // A still map: no dragging or zooming, so a finger scrolling the page never gets caught in it.
  const map = new MapView({
    container: el, style: STYLE, center: [lng, lat], zoom: 16, interactive: false,
    // The OpenStreetMap credit stays on show as one line (the folded version covers half the map).
    attributionControl: { compact: false },
  });
  new Marker({ color: brand }).setLngLat([lng, lat]).addTo(map);
  // If the map hasn't loaded within 15 seconds (no connection, tiles down), take the empty box away
  // rather than leave a blank frame. A single missing tile later doesn't matter.
  let loaded = false;
  map.on('load', () => { loaded = true; });
  setTimeout(() => { if (!loaded) { map.remove(); el.hidden = true; } }, 15_000);
}
