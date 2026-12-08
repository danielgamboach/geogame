// Mapa del mundo en alta resolución (Natural Earth 1:10m) para la pantalla completa de la guía.
// Mismos ids que public/guide/world.json. Uso: node scripts/build-world-hi.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const root = new URL("..", import.meta.url).pathname;
const iso = require("i18n-iso-countries");
const topo = JSON.parse(readFileSync(root + "node_modules/world-atlas/countries-10m.json", "utf8"));
for (const g of topo.objects.countries.geometries) {
  const a2 = iso.numericToAlpha2(String(g.id ?? "").padStart(3, "0"));
  g.id = a2 ?? (g.properties?.name === "Kosovo" ? "XK" : g.properties?.name === "N. Cyprus" ? "CY" : g.properties?.name === "Somaliland" ? "SO" : `X-${g.properties?.name}`);
  g.properties = { name: g.properties?.name };
}
writeFileSync(root + "public/guide/world-hi.json", JSON.stringify(topo));
