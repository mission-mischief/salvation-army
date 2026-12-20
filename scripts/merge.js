import { readFileSync, writeFileSync, existsSync } from 'fs';

const ATHENA_FILE = 'data/salvation-army.json';
const OSM_FILE    = 'data/osm-salvation-army.json';
const OUT_FILE    = 'data/salvation-army.json';

function meters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const athena = existsSync(ATHENA_FILE) ? JSON.parse(readFileSync(ATHENA_FILE, 'utf8')) : [];
const osm    = existsSync(OSM_FILE)    ? JSON.parse(readFileSync(OSM_FILE, 'utf8'))    : [];

console.log(`Athena: ${athena.length}, OSM: ${osm.length}`);

// Keep all Athena records, add OSM only if no Athena record within 150m
const merged = [...athena];

for (const loc of osm) {
  const duplicate = athena.some(a =>
    a.lat && a.lng && meters(a.lat, a.lng, loc.lat, loc.lng) < 150
  );
  if (!duplicate) merged.push(loc);
}

writeFileSync(OUT_FILE, JSON.stringify(merged, null, 2));
console.log(`Merged: ${merged.length} total (${merged.length - athena.length} added from OSM)`);
