import fetch from 'node-fetch';
import { writeFileSync, readFileSync, mkdirSync, existsSync } from 'fs';

const OVERPASS_MIRRORS = [
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass-api.de/api/interpreter',
];

const STATE_BBOXES = [
  ['AL',[30.1,-88.5,35.0,-84.9]],
  ['AK',[54.5,-163.0,71.5,-129.0]],
  ['AZ',[31.3,-114.8,37.0,-109.0]],
  ['AR',[33.0,-94.6,36.5,-89.6]],
  ['CA',[32.5,-124.5,42.0,-114.1]],
  ['CO',[36.9,-109.1,41.0,-102.0]],
  ['CT',[40.9,-73.7,42.1,-71.8]],
  ['DE',[38.4,-75.8,39.8,-75.0]],
  ['FL',[24.4,-87.6,31.0,-80.0]],
  ['GA',[30.4,-85.6,35.0,-80.8]],
  ['HI',[18.9,-160.3,22.2,-154.8]],
  ['ID',[41.9,-117.2,49.0,-111.0]],
  ['IL',[36.9,-91.5,42.5,-87.0]],
  ['IN',[37.7,-88.1,41.8,-84.8]],
  ['IA',[40.4,-96.6,43.5,-90.1]],
  ['KS',[36.9,-102.1,40.0,-94.6]],
  ['KY',[36.5,-89.6,39.1,-81.9]],
  ['LA',[28.9,-94.0,33.0,-88.8]],
  ['ME',[43.0,-71.1,47.5,-66.9]],
  ['MD',[37.9,-79.5,39.7,-75.0]],
  ['MA',[41.2,-73.5,42.9,-69.9]],
  ['MI',[41.7,-90.4,48.3,-82.4]],
  ['MN',[43.5,-97.2,49.4,-89.5]],
  ['MS',[30.1,-91.7,35.0,-88.1]],
  ['MO',[35.9,-95.8,40.6,-89.1]],
  ['MT',[44.3,-116.0,49.0,-104.0]],
  ['NE',[39.9,-104.1,43.0,-95.3]],
  ['NV',[35.0,-120.0,42.0,-114.0]],
  ['NH',[42.7,-72.6,45.3,-70.6]],
  ['NJ',[38.9,-75.6,41.4,-73.9]],
  ['NM',[31.3,-109.1,37.0,-103.0]],
  ['NY',[40.5,-79.8,45.0,-71.9]],
  ['NC',[33.8,-84.3,36.6,-75.5]],
  ['ND',[45.9,-104.1,49.0,-96.6]],
  ['OH',[38.4,-84.8,42.0,-80.5]],
  ['OK',[33.6,-103.0,37.0,-94.4]],
  ['OR',[41.9,-124.6,46.3,-116.5]],
  ['PA',[39.7,-80.5,42.3,-74.7]],
  ['RI',[41.1,-71.9,42.0,-71.1]],
  ['SC',[32.0,-83.4,35.2,-78.5]],
  ['SD',[42.5,-104.1,45.9,-96.4]],
  ['TN',[34.9,-90.3,36.7,-81.6]],
  ['TX',[25.8,-106.6,36.5,-93.5]],
  ['UT',[36.9,-114.1,42.0,-109.0]],
  ['VT',[42.7,-73.4,45.0,-71.5]],
  ['VA',[36.5,-83.7,39.5,-75.2]],
  ['WA',[45.5,-124.8,49.0,-116.9]],
  ['WV',[37.2,-82.6,40.6,-77.7]],
  ['WI',[42.5,-92.9,47.1,-86.8]],
  ['WY',[40.9,-111.1,45.0,-104.1]],
  ['PR',[17.9,-65.1,18.6,-64.5]],
];

const CHECKPOINT = 'data/osm-checkpoint.json';

function buildQuery(bbox) {
  const b = bbox.join(',');
  return `[out:json][timeout:60];
(
  node["name"~"Salvation Army",i](${b});
  way["name"~"Salvation Army",i](${b});
);
out center tags;`;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

function slugify(str) {
  return (str || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

async function queryOverpass(query) {
  for (const mirror of OVERPASS_MIRRORS) {
    try {
      const res = await fetch(mirror, {
        method: 'POST',
        body: `data=${encodeURIComponent(query)}`,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('json')) return res.json();
    } catch { /* try next */ }
  }
  throw new Error('All Overpass mirrors failed');
}

async function main() {
  mkdirSync('data', { recursive: true });

  let checkpoint = { done: [], stores: [] };
  if (existsSync(CHECKPOINT)) {
    checkpoint = JSON.parse(readFileSync(CHECKPOINT, 'utf8'));
    console.log(`Resuming — ${checkpoint.done.length} states done, ${checkpoint.stores.length} stores so far`);
  }

  const doneSet = new Set(checkpoint.done);
  const seen = new Set(checkpoint.stores.map(s => s.id));
  const stores = checkpoint.stores;
  const today = new Date().toISOString().slice(0, 10);

  for (let i = 0; i < STATE_BBOXES.length; i++) {
    const [stateCode, bbox] = STATE_BBOXES[i];
    if (doneSet.has(stateCode)) continue;

    process.stdout.write(`[${i + 1}/${STATE_BBOXES.length}] ${stateCode}... `);
    try {
      const json = await queryOverpass(buildQuery(bbox));
      let added = 0;
      for (const el of json.elements) {
        const name = el.tags?.name || '';
        if (!/salvation army/i.test(name)) continue;

        const lat = el.lat ?? el.center?.lat;
        const lng = el.lon ?? el.center?.lon;
        if (!lat || !lng) continue;

        const state = (el.tags?.['addr:state'] || stateCode).replace(/^US-/, '');
        const city = el.tags?.['addr:city'] || null;
        const id = `salvation_army_osm_${slugify(state)}_${slugify(city)}_${String(el.id).slice(-6)}`;
        if (seen.has(id)) continue;
        seen.add(id);
        added++;

        stores.push({
          id,
          name,
          brand: 'The Salvation Army',
          type: 'salvation_army',
          address: el.tags?.['addr:street']
            ? `${el.tags['addr:housenumber'] || ''} ${el.tags['addr:street']}`.trim()
            : null,
          city,
          state,
          zip: el.tags?.['addr:postcode'] || null,
          lat,
          lng,
          website: el.tags?.website || null,
          phone: el.tags?.phone || el.tags?.['contact:phone'] || null,
          verified: false,
          active: true,
          flagged: false,
          flagCount: 0,
          ratingAvg: null,
          ratingCount: 0,
          overtureId: null,
          source: 'osm',
          lastUpdated: today,
        });
      }
      console.log(`${added} locations`);
    } catch (e) {
      console.log(`FAILED — ${e.message}`);
    }

    checkpoint.done.push(stateCode);
    checkpoint.stores = stores;
    writeFileSync(CHECKPOINT, JSON.stringify(checkpoint));

    if (i < STATE_BBOXES.length - 1) await sleep(10000);
  }

  writeFileSync('data/osm-salvation-army.json', JSON.stringify(stores, null, 2));
  console.log(`Wrote ${stores.length} locations to data/osm-salvation-army.json`);
}

main().catch(err => { console.error(err); process.exit(1); });
