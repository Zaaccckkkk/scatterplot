export function formatNumber(value, digits = 3) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "No data";
  }

  const absValue = Math.abs(value);

  if (absValue >= 1000) {
    return value.toLocaleString("en-US", {
      maximumFractionDigits: 0,
    });
  }

  if (absValue >= 100) {
    return value.toLocaleString("en-US", {
      maximumFractionDigits: 1,
    });
  }

  return value.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  });
}

export function titleCase(value) {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function dimensionLabel(value) {
  if (value === "adaptive_incapacity") {
    return "Adaptive Incapacity";
  }

  return titleCase(value);
}
