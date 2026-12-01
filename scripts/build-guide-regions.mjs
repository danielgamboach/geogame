// Genera public/guide/regions/<ISO>.json (GeoJSON) para países con subdivisiones.
// Fuente: sane-topojson (MIT), datos de Natural Earth (dominio público).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { feature } from "topojson-client";
const root = new URL("..", import.meta.url).pathname;
const topo = JSON.parse(readFileSync(root + "node_modules/sane-topojson/dist/world_50m.json", "utf8"));
const all = feature(topo, topo.objects.subunits).features;
const MAP = { USA: "US", CAN: "CA", AUS: "AU", BRA: "BR" };
mkdirSync(root + "public/guide/regions", { recursive: true });
const round = (c) => (typeof c[0] === "number" ? [Math.round(c[0] * 100) / 100, Math.round(c[1] * 100) / 100] : c.map(round));
for (const [gu, iso] of Object.entries(MAP)) {
  const features = all
    .filter((f) => f.properties.gu === gu)
    .map((f) => ({ type: "Feature", id: String(f.id), properties: {}, geometry: { ...f.geometry, coordinates: round(f.geometry.coordinates) } }));
  writeFileSync(root + `public/guide/regions/${iso}.json`, JSON.stringify({ type: "FeatureCollection", features }));
  console.log(iso, features.length);
}
