// Genera los assets de los juegos de banderas y siluetas:
//   public/flags/XX.svg   (desde flag-icons, MIT)
//   public/shapes/XX.json ({ d, w, h }, desde Natural Earth vía world-atlas, dominio público)
// Uso: node scripts/build-geo-assets.mjs
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { feature } from "topojson-client";
import { geoArea, geoAzimuthalEqualArea, geoCentroid, geoDistance, geoPath } from "d3-geo";

const require = createRequire(import.meta.url);
const countries = require("i18n-iso-countries");
const root = new URL("..", import.meta.url).pathname;

// 193 estados miembros de la ONU + Palestina (estado observador).
const UN = readFileSync(root + "src/data/un-codes.txt", "utf8").trim().split(/\s+/);

mkdirSync(root + "public/flags", { recursive: true });
mkdirSync(root + "public/shapes", { recursive: true });

// Todas las banderas disponibles (la guía incluye territorios, no solo la ONU).
for (const file of readdirSync(root + "node_modules/flag-icons/flags/4x3")) {
  const code = file.replace(".svg", "").toUpperCase();
  if (/^[A-Z]{2}$/.test(code)) copyFileSync(root + `node_modules/flag-icons/flags/4x3/${file}`, root + `public/flags/${code}.svg`);
}

function load(res) {
  const topo = JSON.parse(readFileSync(root + `node_modules/world-atlas/countries-${res}.json`, "utf8"));
  const byCode = new Map();
  for (const f of feature(topo, topo.objects.countries).features) {
    const a2 = countries.numericToAlpha2(String(f.id).padStart(3, "0"));
    if (a2) byCode.set(a2, f);
  }
  return byCode;
}

const m50 = load("50m");
const m10 = load("10m");
const SIZE = 300;
const missing = [];
const playable = [];

// Se queda con el territorio principal: polígonos cercanos al más grande
// (~1000 km) o al menos 30% de su tamaño. Así Ecuador no incluye Galápagos lejos,
// Francia no incluye la Guayana y los archipiélagos no quedan como puntos sueltos.
function mainland(f) {
  if (f.geometry.type !== "MultiPolygon") return f;
  const polys = f.geometry.coordinates.map((coordinates) => {
    const g = { type: "Polygon", coordinates };
    return { coordinates, area: geoArea(g), c: geoCentroid(g) };
  });
  const main = polys.reduce((a, b) => (b.area > a.area ? b : a));
  const keep = polys.filter((p) => p === main || p.area >= main.area * 0.3 || geoDistance(p.c, main.c) < 0.16);
  return { ...f, geometry: { type: "MultiPolygon", coordinates: keep.map((p) => p.coordinates) } };
}

for (const code of UN) {
  const raw = m50.get(code) ?? m10.get(code);
  const f = raw && mainland(raw);
  if (!f) { missing.push(code); continue; }
  const [lon, lat] = geoCentroid(f);
  // Proyección centrada en el país: evita cortes en el antimeridiano (Rusia, Fiyi, Kiribati).
  const proj = geoAzimuthalEqualArea().rotate([-lon, -lat]).fitSize([SIZE, SIZE], f);
  const path = geoPath(proj).digits(1);
  const d = path(f);
  const [[x0, y0], [x1, y1]] = path.bounds(f);
  // Cuánto del recuadro ocupa la silueta: los atolones dispersos quedan casi invisibles.
  const fill = path.area(f) / ((x1 - x0) * (y1 - y0));
  if (fill >= 0.04) playable.push(code);
  writeFileSync(
    root + `public/shapes/${code}.json`,
    JSON.stringify({ d, viewBox: [x0, y0, x1 - x0, y1 - y0].map((n) => Math.round(n * 10) / 10).join(" ") })
  );
}

writeFileSync(root + "src/data/shape-codes.json", JSON.stringify(playable));
console.log(`excluded from shapes (too sparse): ${UN.filter((c) => !playable.includes(c) && !missing.includes(c)).join(" ")}`);
console.log(`flags: ${UN.length}, shapes: ${UN.length - missing.length}, missing shapes: ${missing.join(" ") || "none"}`);
