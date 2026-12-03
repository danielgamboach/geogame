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
    // Algunos códigos se repiten (Australia y las islas Ashmore y Cartier comparten 036):
    // se queda con el más grande para que un islote no reemplace al país.
    if (a2 && (!byCode.has(a2) || geoArea(f) > geoArea(byCode.get(a2)))) byCode.set(a2, f);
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
// Algunos anillos exteriores vienen con el sentido invertido y d3 los lee como "todo el globo
// menos el país" (Maldivas en 10m salía como un círculo): se invierten.
function rewind(f) {
  const fix = (rings) => rings.map((r, i) => (i === 0 && geoArea({ type: "Polygon", coordinates: [r] }) > 2 * Math.PI ? [...r].reverse() : r));
  const g = f.geometry;
  if (g.type === "Polygon") return { ...f, geometry: { ...g, coordinates: fix(g.coordinates) } };
  if (g.type === "MultiPolygon") return { ...f, geometry: { ...g, coordinates: g.coordinates.map(fix) } };
  return f;
}

function mainland(f) {
  f = rewind(f);
  if (f.geometry.type !== "MultiPolygon") return f;
  const polys = f.geometry.coordinates.map((coordinates) => {
    const g = { type: "Polygon", coordinates };
    return { coordinates, area: geoArea(g), c: geoCentroid(g) };
  });
  const main = polys.reduce((a, b) => (b.area > a.area ? b : a));
  const keep = polys.filter((p) => p === main || p.area >= main.area * 0.3 || geoDistance(p.c, main.c) < 0.16);
  return { ...f, geometry: { type: "MultiPolygon", coordinates: keep.map((p) => p.coordinates) } };
}

function render(raw) {
  const f = mainland(raw);
  const [lon, lat] = geoCentroid(f);
  // Proyección centrada en el país: evita cortes en el antimeridiano (Rusia, Fiyi, Kiribati).
  const proj = geoAzimuthalEqualArea().rotate([-lon, -lat]).fitSize([SIZE, SIZE], f);
  const path = geoPath(proj).digits(1);
  const [[x0, y0], [x1, y1]] = path.bounds(f);
  // Cuánto del recuadro ocupa la silueta: los atolones dispersos quedan casi invisibles.
  return { d: path(f), box: [x0, y0, x1 - x0, y1 - y0], fill: path.area(f) / ((x1 - x0) * (y1 - y0)) };
}

for (const code of UN) {
  // Países pequeños (< ~20.000 km²) en alta resolución: en 50m quedan como polígonos toscos.
  // Si en 10m quedan dispersos (Mauricio, Seychelles), se vuelve a 50m.
  const lo = m50.get(code), hi = m10.get(code);
  let s = lo && render(lo);
  if (hi && (!lo || geoArea(lo) < 5e-4)) {
    const h = render(hi);
    if (!s || h.fill >= 0.04 || s.fill < 0.04) s = h;
  }
  if (!s) { missing.push(code); continue; }
  const { d, box, fill } = s;
  if (fill >= 0.04) playable.push(code);
  writeFileSync(
    root + `public/shapes/${code}.json`,
    JSON.stringify({ d, viewBox: box.map((n) => Math.round(n * 10) / 10).join(" ") })
  );
}

writeFileSync(root + "src/data/shape-codes.json", JSON.stringify(playable));
console.log(`excluded from shapes (too sparse): ${UN.filter((c) => !playable.includes(c) && !missing.includes(c)).join(" ")}`);
console.log(`flags: ${UN.length}, shapes: ${UN.length - missing.length}, missing shapes: ${missing.join(" ") || "none"}`);
