# missionmischief-salvation-army

Salvation Army location data for [Mission Mischief](https://missionmischief.online) — powering donation and thrift store missions across the US.

## Data Feed

```
https://mission-mischief.github.io/salvation-army/data/salvation-army.json
```

<!-- RECORD_COUNT_START -->3490<!-- RECORD_COUNT_END -->

## Schema

```json
{
  "id": "salvation_army_tx_mansfield_0e4bbc",
  "name": "Salvation Army",
  "brand": "The Salvation Army",
  "type": "salvation_army",
  "subtype": "thrift_store",
  "address": "936 U.S. 287 Frontage Rd",
  "city": "Mansfield",
  "state": "TX",
  "zip": "76063",
  "lat": 32.58187904,
  "lng": -97.1286055,
  "phone": "+16825188961",
  "website": "http://www.salvationarmyusa.org/",
  "hasEvents": false,
  "overtureId": "5470b8b5-5db6-4709-a0db-d480e60e4bbc",
  "lastUpdated": "2025-01-06"
}
```

> Future fields to consider: `verified`, `active`, `flagged`, `flagCount`, `ratingAvg`, `ratingCount` — for moderation and user ratings once that system is built.

## How It Works

Two sources are merged and deduped by proximity (150m threshold):

1. **Overture Maps via AWS Athena** — brand-matched query for `The Salvation Army`
2. **salvationarmyusa.org** — scraped directly from the official location finder API

Athena wins on duplicates. Monthly GitHub Action runs both fetches, merges, validates the count (must be 3,000+), and commits.

## Refresh Schedule

Monthly — 4AM UTC on the 1st of every month.
Can also be triggered manually via `workflow_dispatch` in GitHub Actions.

## Local Development

```bash
npm install
node scripts/fetch-salvation-army.js   # Athena pull
node scripts/supplement-osm.js         # salvationarmyusa.org pull
node scripts/merge.js                  # merge + dedupe
```

## Data Sources

- [Overture Maps Foundation](https://overturemaps.org/) Places dataset — [CDLA Permissive 2.0](https://cdla.dev/permissive-2-0/)
- [The Salvation Army USA](https://www.salvationarmyusa.org/) public location finder

## License

Copyright (c) 2026 Loyal9 LLC. MIT License — see [LICENSE](./LICENSE) for details.
