const SENSITIVITY_VARIABLES = [
  {
    id: "ovrcwdp",
    label: "Overcrowded housing units",
  },
  {
    id: "grpqp",
    label: "Population in group quarters",
  },
  {
    id: "u5p",
    label: "Age 5 or below",
  },
  {
    id: "p65p",
    label: "Age 65 and up",
  },
  {
    id: "blt80p",
    label: "Central air conditioning",
    proxyFor:
      "Design reference indicator proxied with `blt80p` (housing units built in 1980 or later), the closest available field in the provided MAPC files.",
  },
  {
    id: "blt59p",
    label: "Basements at risk of flooding",
    proxyFor:
      "Design reference indicator proxied with `blt59p` (housing units built before 1960), the closest available field in the provided MAPC files.",
  },
  {
    id: "disp",
    label: "Disability prevalence",
  },
  {
    id: "hrtdp",
    label: "Cardiovascular disease prevalence",
  },
  {
    id: "asthp",
    label: "Asthma hospitalization rate",
  },
  {
    id: "diabp",
    label: "Diabetes prevalence",
  },
  {
    id: "jobexpp",
    label: "Highly exposed workers",
  },
];

const ADAPTIVE_INCAPACITY_VARIABLES = [
  {
    id: "rhup",
    label: "Renter-occupied housing units",
  },
  {
    id: "mobhup",
    label: "Mobile housing units",
  },
  {
    id: "novehp",
    label: "Households w/o a vehicle",
  },
  {
    id: "nointp",
    label: "Households w/o internet access",
  },
  {
    id: "hsplusp",
    label: "Educational attainment",
  },
  {
    id: "unempp",
    label: "Unemployment rate",
  },
  {
    id: "mhi",
    label: "Median household income",
  },
  {
    id: "povp",
    label: "Poverty rate",
  },
  {
    id: "hisp",
    label: "Latinx population",
  },
  {
    id: "nhbp",
    label: "Black population",
  },
  {
    id: "nhasp",
    label: "Asian population",
  },
  {
    id: "nhothp",
    label: "Indigenous, multi or another race",
  },
  {
    id: "aln65p",
    label: "Age 65 and up living alone",
  },
  {
    id: "sngparp",
    label: "Single-parent families",
  },
  {
    id: "lngisop",
    label: "Linguistic isolation",
  },
  {
    id: "nohinsp",
    label: "Population w/o health insurance",
  },
  {
    id: "dres15p",
    label: "Population living in different residence",
  },
];

// The MAPC score fields use `ac_*`, so the app keeps the internal key
// `adaptive_incapacity` aligned with the dataset while exposing the same term
// in the UI.
export const DIMENSION_CONFIG = {
  exposure: {
    label: "Exposure",
    byHazard: {
      heat: [
        {
          id: "avgtemp",
          label: "Extreme heat (land surface temp)",
        },
      ],
      flood: [
        {
          id: "fzp",
          label: "Flood risk (FEMA flood zones)",
        },
        {
          id: "slr8inp",
          label: 'Future storm surge with 8" of sea level rise',
        },
        {
          id: "slr339p",
          label: `Future storm surge with 3'5" of sea level rise`,
        },
      ],
    },
  },
  sensitivity: {
    label: "Sensitivity",
    variables: SENSITIVITY_VARIABLES,
  },
  adaptive_incapacity: {
    label: "Adaptive Incapacity",
    variables: ADAPTIVE_INCAPACITY_VARIABLES,
  },
};

export const DEFAULT_VARIABLE_COUNT = 4;

export function variableConfigsForSelection(dimension, hazard) {
  const config = DIMENSION_CONFIG[dimension];
  if (!config) {
    return [];
  }

  if (config.byHazard) {
    return config.byHazard[hazard] ?? [];
  }

  return config.variables ?? [];
}

export function variableIdsForSelection(dimension, hazard) {
  return variableConfigsForSelection(dimension, hazard).map((item) => item.id);
}

export function defaultVariableIdsForSelection(dimension, hazard) {
  return variableIdsForSelection(dimension, hazard).slice(0, DEFAULT_VARIABLE_COUNT);
}

export const VARIABLE_CONFIG_BY_ID = Object.fromEntries(
  Object.values(DIMENSION_CONFIG)
    .flatMap((dimension) =>
      dimension.byHazard
        ? Object.values(dimension.byHazard).flatMap((items) => items)
        : dimension.variables ?? [],
    )
    .map((item) => [item.id, item]),
);
