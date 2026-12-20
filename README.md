# Salvation Army Locations

A dataset of Salvation Army thrift stores and donation centers across the United States, served as a static JSON API via GitHub Pages.

## Data

**[`data/salvation-army.json`](https://mission-mischief.github.io/salvation-army/data/salvation-army.json)** — 3,488 US Salvation Army locations with name, address, coordinates, phone, and website.

Each record includes:
- `id` — unique identifier
- `name`, `brand`, `type` — store details
- `address`, `city`, `state`, `zip` — location
- `lat`, `lng` — coordinates
- `phone`, `website` — contact info
- `verified`, `active`, `flagged` — status flags
- `source` — data origin
- `lastUpdated` — date last refreshed

## How It Works

Location data is fetched directly from the official Salvation Army location finder at [salvationarmyusa.org](https://www.salvationarmyusa.org/location-finder/), merged with a supplemental Athena query, deduped by proximity, and written to `data/salvation-army.json`. A GitHub Actions workflow keeps the data up to date monthly.

## Data Source

Data sourced from [The Salvation Army USA](https://www.salvationarmyusa.org/) via their public location finder.

## License

MIT © 2026 Loyal9 LLC
