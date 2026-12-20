# Salvation Army Locations

A dataset of Salvation Army thrift stores and donation centers across the United States, updated automatically and served as a static JSON API via GitHub Pages.

## Data

**[`data/salvation-army.json`](https://mission-mischief.github.io/salvation-army/data/salvation-army.json)** — A list of US Salvation Army locations with name, address, coordinates, phone, and website.

Each record includes:
- `id` — unique identifier
- `name`, `brand`, `type` — store details
- `address`, `city`, `state`, `zip` — location
- `lat`, `lng` — coordinates
- `phone`, `website` — contact info
- `verified`, `active`, `flagged` — status flags
- `lastUpdated` — date last refreshed

## How It Works

Location data is queried from the [Overture Maps](https://overturemaps.org/) places dataset via AWS Athena, transformed, and written to `data/salvation-army.json`. A GitHub Actions workflow keeps the data up to date.

## Data Source

Data sourced from [Overture Maps Foundation](https://overturemaps.org/) — an open map dataset built on contributions from Amazon, Meta, Microsoft, and TomTom, available under the [CDLA Permissive 2.0](https://cdla.dev/permissive-2-0/) license.

## License

MIT © 2026 Loyal9 LLC
