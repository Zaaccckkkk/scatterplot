# MAPC Climate Vulnerability Explorer

A polished Svelte + D3 website for exploring municipality-level climate vulnerability patterns in the MAPC dataset through linked scatter-plot small multiples.

## What this project includes

- A complete Svelte website with:
  - intro and framing copy
  - interactive control panel
  - responsive small-multiple scatter plots
  - hover tooltips
  - linked municipality selection across plots
  - interpretation and methodology sections
- A preprocessing script at `scripts/preprocess-mapc.js`
- Cleaned municipality-level outputs:
  - `src/data/mapc_municipal_climate.json`
  - `src/data/mapc_municipal_climate.csv`

## Raw files inspected

The `raw_data/` folder contains:

- `mapc_climate.csv`
- `mapc_climate.dbf`
- `mapc_climate.json`
- `mapc_climate.prj`
- `mapc_climate.shp`
- `mapc_climate.shx`
- `MAPC_METADATA.xlsx`

The website primarily uses `mapc_climate.csv` plus the field descriptions from `MAPC_METADATA.xlsx`. The shapefile, DBF, and JSON were inspected as source context but are not needed for the scatter-plot website because the final deliverable focuses on municipality-level indicators rather than mapping geometry.

## Data structure and field choices

### Municipality field

- Municipality name: `municipal`
- Municipality ID: `muni_id`

### Hazard fields used by the website

- Heat:
  - exposure score: `exp_ht`
  - sensitivity score: `sens_ht`
  - adaptive incapacity score: `ac_ht`
- Flood:
  - exposure score: `exp_fz`
  - sensitivity score: `sens_fz`
  - adaptive incapacity score: `ac_fz`

### Important flood assumption

The raw CSV includes three flood-related score families:

- `*_fz` for flood zone
- `*_8in` for 8-inch sea-level-rise storm surge
- `*_339` for 3.39-foot sea-level-rise storm surge

The `8in` and `339` fields are sparsely populated, while the `fz` fields cover nearly the whole region. Because the assignment asked for a simple `heat` / `flood` hazard selector, this project interprets `flood` as the flood-zone family (`exp_fz`, `sens_fz`, `ac_fz`). The coastal storm-surge raw variables remain available in the variable list, but they are not the main hazard scores.

## How preprocessing works

The source CSV is tract-level, not municipality-level. The preprocessing script:

1. reads `raw_data/mapc_climate.csv`
2. treats `-9` as missing data
3. groups rows by `municipal`
4. computes an arithmetic mean across tract values for each municipality
5. writes the cleaned municipality-level dataset to JSON and CSV

### Aggregation note

The municipality summary is an unweighted mean of tract-level values. The raw files do not provide all denominators needed to reconstruct fully population-weighted municipal estimates for every variable, so this project uses the most defensible consistent aggregation available from the provided files and documents that limitation here.

## Variable selection logic

The raw MAPC files do not include a direct lookup table that assigns every raw indicator to a single vulnerability dimension. To avoid inventing that mapping, the website uses this approach:

- all tract-derived indicators are available in the variable selector
- for each hazard/dimension combination, the default four variables are the strongest municipality-level Pearson correlations with the selected score
- defaults must also have broad municipality coverage, so sparse coastal indicators do not dominate the first view

This keeps the defaults data-driven while still letting users choose any available indicator.

## Run locally

Install dependencies:

```bash
npm install
```

Rebuild the cleaned dataset:

```bash
npm run preprocess
```

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

## Project structure

- `raw_data/` original MAPC files
- `scripts/preprocess-mapc.js` preprocessing
- `src/App.svelte` page layout and state
- `src/components/` reusable UI and scatter-plot components
- `src/data/` cleaned municipality-level outputs

## Verified locally

- `npm run preprocess`
- `npm run build`

## Remaining ambiguities

- The MAPC metadata workbook describes field meanings but does not fully document a canonical municipality aggregation method for every indicator.
- The workbook also does not provide an explicit raw-variable-to-dimension crosswalk for the interactive selector, so the default variable ranking is inferred from the observed municipality-level relationships in the provided data.
