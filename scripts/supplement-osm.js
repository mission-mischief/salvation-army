import fetch from 'node-fetch';
import { writeFileSync, mkdirSync } from 'fs';

const URL = 'https://www.salvationarmyusa.org/locations.json?_bypassError=true';

function slugify(str) {
  return (str || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

function cleanPhone(p) {
  if (!p) return null;
  const digits = p.replace(/\D/g, '');
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits[0] === '1') return `+${digits}`;
  return p;
}

function cleanName(name) {
  return (name || '').replace(/&amp;/g, '&').trim();
}

async function main() {
  console.log('Fetching from salvationarmyusa.org...');
  const res = await fetch(URL, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();

  const records = Array.isArray(json) ? json : json.locations ?? json.data ?? Object.values(json).find(Array.isArray);
  if (!records) throw new Error('Could not find locations array in response');

  console.log(`Got ${records.length} records`);
  const today = new Date().toISOString().slice(0, 10);

  const locations = records
    .filter(r => r.latitude && r.longitude)
    .map(r => {
      const lat = parseFloat(r.latitude);
      const lng = parseFloat(r.longitude);
      if (!isFinite(lat) || !isFinite(lng)) return null;

      const state = (r.state || '').trim();
      const city = (r.city || '').trim();
      const suffix = (r.zuid || '').slice(-6) || Math.random().toString(36).slice(2, 8);

      return {
        id:          `salvation_army_${slugify(state)}_${slugify(city)}_${suffix}`,
        name:        cleanName(r.name),
        brand:       'The Salvation Army',
        type:        'salvation_army',
        address:     r.address?.trim() || null,
        city:        city || null,
        state,
        zip:         r.zipcode?.trim() || null,
        lat,
        lng,
        website:     r.redirect_url?.trim() || `https://www.salvationarmyusa.org${r.url}`,
        phone:       cleanPhone(r.contact_number),
        verified:    false,
        active:      true,
        flagged:     false,
        flagCount:   0,
        ratingAvg:   null,
        ratingCount: 0,
        overtureId:  null,
        source:      'salvationarmyusa.org',
        lastUpdated: today,
      };
    })
    .filter(Boolean);

  mkdirSync('data', { recursive: true });
  writeFileSync('data/osm-salvation-army.json', JSON.stringify(locations, null, 2));
  console.log(`Wrote ${locations.length} locations to data/osm-salvation-army.json`);
}

main().catch(err => { console.error(err); process.exit(1); });
