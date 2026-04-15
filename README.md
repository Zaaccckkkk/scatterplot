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

The website now uses a curated indicator mapping that follows the project design reference rather than municipality-level correlation ranking.

- the variable selector only shows indicators assigned to the current hazard/dimension view
- exposure is hazard-specific: heat exposure only uses extreme heat, while flood exposure uses the three flood-related indicators
- sensitivity and adaptive incapacity use shared indicator lists across heat and flood
- the default selected variables are the first available indicators in the curated list, up to four scatter plots
- this keeps the interaction aligned with the conceptual MAPC framework used in the design materials

The UI uses the term Adaptive Incapacity, matching the internal score-field key `adaptive_incapacity` and the existing `ac_*` MAPC fields.

Two design-reference indicators do not appear verbatim in the provided MAPC files, so the implementation uses the closest available fields and documents them in code and the cleaned metadata:

- Central air conditioning -> `blt80p`
- Basements at risk of flooding -> `blt59p`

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

## Publish as a real website

This project is configured to deploy as a static website on GitHub Pages, so it can live at a URL like:

```text
https://<your-github-username>.github.io/<your-repo-name>/
```

For example, if your GitHub username is `Zaaccckkkk` and the repository is named `scatterplot`, the published site URL will be:

```text
https://Zaaccckkkk.github.io/scatterplot/
```

### What was added to support this

- `vite.config.js` now detects the GitHub Pages base path automatically during GitHub Actions builds
- `.github/workflows/deploy.yml` builds and deploys the site to GitHub Pages
- `public/.nojekyll` ensures GitHub Pages serves the generated static files directly

### How to publish it

1. Push this project to a GitHub repository.
2. Make sure your default branch is `main`.
3. In GitHub, open the repository settings.
4. Go to `Settings` -> `Pages`.
5. Under `Build and deployment`, set `Source` to `GitHub Actions`.
6. Push to `main`, or manually run the `Deploy To GitHub Pages` workflow from the `Actions` tab.
7. After the workflow finishes, GitHub will publish the site at:

```text
https://<your-github-username>.github.io/<your-repo-name>/
```

### Important note about data files

The deployment workflow builds from the committed cleaned files in `src/data/`.
That means:

- you do **not** need `raw_data/` on GitHub for the website to deploy
- if you change the raw MAPC inputs locally, run:

```bash
npm run preprocess
```

and commit the updated files in `src/data/` before pushing

### Optional: build locally for a GitHub Pages path

If you want to test a Pages-style base path locally, you can build with:

```bash
BASE_PATH=/scatterplot/ npm run build
```

Then preview the production output with:

```bash
npm run preview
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
- The provided files do not include literal fields for central air conditioning or basements at risk of flooding, so the site maps those design-reference indicators to the closest available housing fields: `blt80p` and `blt59p`.
