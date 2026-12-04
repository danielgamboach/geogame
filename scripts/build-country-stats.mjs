// Genera src/data/country-stats.json para "¿Más o menos?" y "Adivina el país".
// Fuentes: world-countries (superficie, coordenadas, región; ODbL)
//          country-json (población ~2018, datos del Banco Mundial; MIT)
// Uso: node scripts/build-country-stats.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = new URL("..", import.meta.url).pathname;
const UN = readFileSync(root + "src/data/un-codes.txt", "utf8").trim().split(/\s+/);
const wc = require("world-countries");
const pop = require("country-json/src/country-by-population.json");
const abbr = require("country-json/src/country-by-abbreviation.json");

// La fuente usa "UK" para el Reino Unido y "GB" para Irlanda del Norte; "TP" es Timor Oriental.
const FIX = { "United Kingdom": "GB", "Northern Ireland": null, "East Timor": "TL" };
const nameToCode = new Map(abbr.map((a) => [a.country, a.country in FIX ? FIX[a.country] : a.abbreviation]));
// Población faltante en la fuente (Banco Mundial 2018).
const popByCode = new Map([["TL", 1267972]]);
for (const p of pop) {
  const code = nameToCode.get(p.country);
  if (code && p.population && !popByCode.has(code)) popByCode.set(code, p.population);
}

const out = {};
const missing = [];
for (const code of UN) {
  const c = wc.find((x) => x.cca2 === code);
  if (!c) { missing.push(code + ":wc"); continue; }
  const population = popByCode.get(code);
  if (!population) missing.push(code + ":pop");
  out[code] = { area: c.area, pop: population ?? null, lat: c.latlng[0], lng: c.latlng[1], region: c.region, subregion: c.subregion };
}
writeFileSync(root + "src/data/country-stats.json", JSON.stringify(out));
console.log(`countries: ${Object.keys(out).length}, missing: ${missing.join(" ") || "none"}`);
