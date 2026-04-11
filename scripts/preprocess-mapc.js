import fs from "node:fs/promises";
import path from "node:path";

const RAW_CSV_PATH = path.join("raw_data", "mapc_climate.csv");
const OUTPUT_PATH = path.join("src", "data", "mapc_municipal_climate.json");
const OUTPUT_CSV_PATH = path.join("src", "data", "mapc_municipal_climate.csv");

const metadata = {
  ct10_id: "Census 2010 Tract ID",
  muni_id: "Municipal ID",
  municipal: "Municipal name",
  mapc: "Census tract within MAPC region",
  ovrcwdp:
    "Proportion of occupied housing units with overcrowding (more than one occupant per room)",
  grpqp: "Proportion of population living in group quarters",
  u5p: "Proportion of population age 5 or below",
  p65p: "Proportion of population age 65 and up",
  disp: "Percentage of population with a disability",
  blt59p: "Proportion of housing units built before 1960",
  blt80p: "Proportion of housing units built in 1980 or later",
  hrtdp: "Proportion of population with cardiovascular disease",
  diabp: "Proportion of population with diabetes",
  asthp: "Asthma hospitalization rate (cases per 100 residents)",
  jobexpp:
    "Population working outside (firefighters, construction workers, farmers, fishers, and forestry workers)",
  rhup: "Proportion of housing units that are renter-occupied",
  mobhup: "Proportion of occupied housing units that are mobile housing",
  novehp: "Proportion of occupied housing units with no vehicle",
  nointp: "Percentage of households without internet access",
  hsplusp: "Percentage of people with a HS diploma or higher",
  unempp: "Unemployment rate",
  mhi: "Median household income",
  povp: "Poverty rate",
  aln65p: "Proportion of population age 65 and up living alone",
  hisp: "Proportion population identifying as Hispanic",
  nhbp: "Proportion of population identifying as Black or African-American",
  nhasp: "Proportion population identifying as Asian",
  nhothp:
    "Proportion of population identifying as American Indian, Alaskan Native, Native Hawaiian, Pacific Islander, some other race, or two or more races",
  sngparp: "Single-parent families",
  lngisop: "Linguistic isolation (no one over 14 speaking English very well)",
  dres15p: "Population living in different residences from 5 years prior",
  nohinsp: "Proportion of population without health insurance",
  avgtemp:
    "Exposure (Raw): Average land surface temperature per housing unit above air temperature on a hot day",
  fzp:
    "Exposure (Raw): Proportion of housing units in census tract located within a flood zone",
  slr8inp:
    "Exposure (Raw): Proportion of housing units in each census tract expected to a 1% chance storm surge under the 8 in. sea level rise scenario",
  slr339p:
    "Exposure (Raw): Proportion of housing units in each census tract expected to a 1% chance storm surge under the 3.39 ft. (40 in.) sea level rise scenario",
  exp_ht:
    "Exposure (min-max scaled): Average land surface temperature per housing unit above air temperature on a hot day",
  sens_ht: "Sensitivity index score for heat climate impacts",
  ac_ht: "Adaptive capacity index score for heat climate impacts",
  vul_ht: "Vulnerability index score for heat climate impacts",
  exp_fz:
    "Exposure (min-max scaled): Proportion of housing units in census tract located within a flood zone",
  sens_fz: "Sensitivity index score for flood climate impacts: flood zone",
  ac_fz: "Adaptive capacity index score for flood climate impacts: flood zone",
  vul_fz: "Vulnerability index score for flood climate impacts: flood zone",
};

const shortLabels = {
  ovrcwdp: "Overcrowded housing",
  grpqp: "Group quarters population",
  u5p: "Children age 5 and under",
  p65p: "Residents age 65 and over",
  disp: "Residents with a disability",
  blt59p: "Homes built before 1960",
  blt80p: "Homes built since 1980",
  hrtdp: "Cardiovascular disease",
  diabp: "Diabetes prevalence",
  asthp: "Asthma hospitalization rate",
  jobexpp: "Outdoor workers",
  rhup: "Renter-occupied housing",
  mobhup: "Mobile housing",
  novehp: "Households without a vehicle",
  nointp: "Households without internet",
  hsplusp: "High school diploma or higher",
  unempp: "Unemployment rate",
  mhi: "Median household income",
  povp: "Poverty rate",
  aln65p: "Older adults living alone",
  hisp: "Hispanic population",
  nhbp: "Black population",
  nhasp: "Asian population",
  nhothp: "Other race or multiracial population",
  sngparp: "Single-parent families",
  lngisop: "Linguistic isolation",
  dres15p: "Moved in past 5 years",
  nohinsp: "Residents without health insurance",
  avgtemp: "Average land-surface heat",
  fzp: "Housing in flood zone",
  slr8inp: "Housing in 8-inch storm surge",
  slr339p: "Housing in 40-inch storm surge",
};

const scoreFieldMap = {
  heat: {
    exposure: "exp_ht",
    sensitivity: "sens_ht",
    adaptive_incapacity: "ac_ht",
  },
  flood: {
    exposure: "exp_fz",
    sensitivity: "sens_fz",
    adaptive_incapacity: "ac_fz",
  },
};

const EXCLUDED_FIELDS = new Set(["ct10_id", "muni_id", "municipal", "mapc"]);
const SCORE_FIELDS = new Set([
  "exp_ht",
  "sens_ht",
  "ac_ht",
  "vul_ht",
  "exp_fz",
  "sens_fz",
  "ac_fz",
  "vul_fz",
  "exp_8in",
  "sens_8in",
  "ac_8in",
  "vul_8in",
  "exp_339",
  "sens_339",
  "ac_339",
  "vul_339",
]);

function parseCsvRow(line) {
  const values = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];

    if (character === '"') {
      if (inQuotes && line[index + 1] === '"') {
        current += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (character === "," && !inQuotes) {
      values.push(current);
      current = "";
      continue;
    }

    current += character;
  }

  values.push(current);
  return values;
}

function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  const header = parseCsvRow(lines[0]);

  return lines.slice(1).map((line) => {
    const values = parseCsvRow(line);
    return Object.fromEntries(header.map((column, index) => [column, values[index]]));
  });
}

function escapeCsvValue(value) {
  if (value === null || value === undefined) {
    return "";
  }

  const stringValue = String(value);
  if (/[",\n]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
}

function toNumber(value) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const numericValue = Number(value);
  if (!Number.isFinite(numericValue) || numericValue === -9) {
    return null;
  }

  return numericValue;
}

function mean(values) {
  if (!values.length) {
    return null;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function pearsonCorrelation(pairs) {
  if (pairs.length < 8) {
    return null;
  }

  const xs = pairs.map((pair) => pair[0]);
  const ys = pairs.map((pair) => pair[1]);
  const meanX = mean(xs);
  const meanY = mean(ys);

  let numerator = 0;
  let denominatorX = 0;
  let denominatorY = 0;

  for (let index = 0; index < pairs.length; index += 1) {
    const diffX = xs[index] - meanX;
    const diffY = ys[index] - meanY;
    numerator += diffX * diffY;
    denominatorX += diffX ** 2;
    denominatorY += diffY ** 2;
  }

  const denominator = Math.sqrt(denominatorX * denominatorY);
  if (!denominator) {
    return null;
  }

  return numerator / denominator;
}

function makeShortLabel(description) {
  return description
    .replace(/^Exposure \(Raw\):\s*/i, "")
    .replace(/^Proportion of /i, "")
    .replace(/^Percentage of /i, "")
    .replace(/^Population /i, "")
    .replace(/^Median /i, "Median ")
    .replace(/^people /i, "People ")
    .replace(/\s+/g, " ")
    .trim();
}

async function main() {
  const csvText = await fs.readFile(RAW_CSV_PATH, "utf8");
  const rows = parseCsv(csvText);
  const header = Object.keys(rows[0]);

  const candidateVariables = header.filter(
    (field) =>
      !EXCLUDED_FIELDS.has(field) &&
      !field.endsWith("_pr") &&
      !field.endsWith("_cat") &&
      !SCORE_FIELDS.has(field),
  );

  const aggregated = new Map();

  for (const row of rows) {
    const municipality = row.municipal;
    if (!aggregated.has(municipality)) {
      aggregated.set(municipality, {
        municipality,
        muniId: row.muni_id,
        tractCount: 0,
        values: Object.create(null),
      });
    }

    const record = aggregated.get(municipality);
    record.tractCount += 1;

    for (const field of [...candidateVariables, ...SCORE_FIELDS]) {
      if (!record.values[field]) {
        record.values[field] = [];
      }

      const value = toNumber(row[field]);
      if (value !== null) {
        record.values[field].push(value);
      }
    }
  }

  const municipalities = Array.from(aggregated.values())
    .map((record) => {
      const flatValues = {};
      for (const [field, values] of Object.entries(record.values)) {
        flatValues[field] = mean(values);
      }

      return {
        municipality: record.municipality,
        muniId: record.muniId,
        tractCount: record.tractCount,
        ...flatValues,
      };
    })
    .sort((left, right) => left.municipality.localeCompare(right.municipality));

  const coverageThreshold = Math.ceil(municipalities.length * 0.75);
  const variableMeta = candidateVariables.map((field) => {
    const coverageCount = municipalities.filter((municipality) => municipality[field] !== null)
      .length;

    return {
      id: field,
      description: metadata[field] ?? field,
      shortLabel: shortLabels[field] ?? makeShortLabel(metadata[field] ?? field),
      coverageCount,
      coverageRate: coverageCount / municipalities.length,
    };
  });

  const rankedVariables = {};
  const defaultVariables = {};

  for (const [hazard, dimensions] of Object.entries(scoreFieldMap)) {
    rankedVariables[hazard] = {};
    defaultVariables[hazard] = {};

    for (const [dimension, scoreField] of Object.entries(dimensions)) {
      const ranked = variableMeta
        .map((item) => {
          const pairs = municipalities
            .filter(
              (municipality) =>
                municipality[item.id] !== null && municipality[scoreField] !== null,
            )
            .map((municipality) => [municipality[item.id], municipality[scoreField]]);

          const correlation = pearsonCorrelation(pairs);
          if (correlation === null) {
            return null;
          }

          return {
            id: item.id,
            correlation,
            absCorrelation: Math.abs(correlation),
            pairCount: pairs.length,
            coverageRate: item.coverageRate,
          };
        })
        .filter(Boolean)
        .sort((left, right) => right.absCorrelation - left.absCorrelation);

      rankedVariables[hazard][dimension] = ranked.map((item) => item.id);

      const broadCoverageDefaults = ranked
        .filter((item) => item.pairCount >= coverageThreshold)
        .slice(0, 4)
        .map((item) => item.id);

      const fallbackDefaults = ranked
        .filter((item) => !broadCoverageDefaults.includes(item.id))
        .slice(0, Math.max(0, 4 - broadCoverageDefaults.length))
        .map((item) => item.id);

      defaultVariables[hazard][dimension] = [
        ...broadCoverageDefaults,
        ...fallbackDefaults,
      ];
    }
  }

  const output = {
    generatedAt: new Date().toISOString(),
    sourceFiles: [
      "raw_data/mapc_climate.csv",
      "raw_data/mapc_climate.dbf",
      "raw_data/mapc_climate.json",
      "raw_data/mapc_climate.shp",
      "raw_data/MAPC_METADATA.xlsx",
    ],
    aggregation: {
      unit: "municipality",
      municipalityCount: municipalities.length,
      tractCount: rows.length,
      method:
        "Arithmetic mean of tract-level fields grouped by municipality, with -9 treated as missing values.",
      notes: [
        "The raw CSV contains census-tract records, not municipality records.",
        "The website flood toggle uses the flood-zone score family because the 8-inch and 3.39-foot sea-level-rise fields are sparsely populated.",
      ],
    },
    scoreFieldMap,
    variableMeta,
    rankedVariables,
    defaultVariables,
    municipalities,
  };

  await fs.writeFile(OUTPUT_PATH, `${JSON.stringify(output, null, 2)}\n`);

  const municipalityHeader = [
    "municipality",
    "muniId",
    "tractCount",
    ...candidateVariables,
    ...new Set(Object.values(scoreFieldMap).flatMap((item) => Object.values(item))),
  ];

  const csvLines = [
    municipalityHeader.join(","),
    ...municipalities.map((municipality) =>
      municipalityHeader
        .map((field) => escapeCsvValue(municipality[field]))
        .join(","),
    ),
  ];

  await fs.writeFile(OUTPUT_CSV_PATH, `${csvLines.join("\n")}\n`);
  console.log(
    `Wrote ${OUTPUT_PATH} and ${OUTPUT_CSV_PATH} with ${municipalities.length} municipalities.`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
