<script>
  import climateData from "./data/mapc_municipal_climate.json";
  import ControlPanel from "./components/ControlPanel.svelte";
  import ScatterPlotGrid from "./components/ScatterPlotGrid.svelte";
  import Tooltip from "./components/Tooltip.svelte";
  import VulnerabilityBarChart from "./components/VulnerabilityBarChart.svelte";
  import {
    defaultVariableIdsForSelection,
    variableIdsForSelection,
  } from "./config/indicatorConfig.js";

  const hazardLabels = {
    heat: "Heat",
    flood: "Flood",
  };

  let hazard = "heat";
  let dimension = "exposure";
  // Both coordinated views read from and write to the same selection state.
  let selectedMunicipalities = [];
  let pinnedMunicipalities = [];
  let hoveredMunicipality = null;
  let tooltip = null;
  let currentSelectionKey = "";
  let selectedVariables = [];

  const variableMetaById = Object.fromEntries(
    climateData.variableMeta.map((item) => [item.id, item]),
  );

  function defaultVariablesFor(dimensionValue, hazardValue) {
    return defaultVariableIdsForSelection(dimensionValue, hazardValue);
  }

  function setRecommendedVariables() {
    selectedVariables = [...defaultVariablesFor(dimension, hazard)];
  }

  function toggleVariable(variableId) {
    if (!availableVariableIds.includes(variableId)) {
      return;
    }

    if (selectedVariables.includes(variableId)) {
      selectedVariables = selectedVariables.filter((item) => item !== variableId);
      return;
    }

    if (selectedVariables.length >= 4) {
      return;
    }

    selectedVariables = [...selectedVariables, variableId];
  }

  function selectMunicipalities(municipalities) {
    selectedMunicipalities = [...new Set(municipalities)];
  }

  function togglePin(municipality) {
    if (pinnedMunicipalities.includes(municipality)) {
      pinnedMunicipalities = pinnedMunicipalities.filter((item) => item !== municipality);
      return;
    }

    pinnedMunicipalities = [...pinnedMunicipalities, municipality];
  }

  function clearHighlights() {
    selectedMunicipalities = [];
    pinnedMunicipalities = [];
  }

  function clearSelectionOnly() {
    selectedMunicipalities = [];
  }

  function showTooltip(nextTooltip) {
    hoveredMunicipality = nextTooltip.municipality;
    tooltip = nextTooltip;
  }

  function hideTooltip() {
    hoveredMunicipality = null;
    tooltip = null;
  }

  $: availableVariableIds = variableIdsForSelection(dimension, hazard);
  $: selectionKey = `${dimension}:${availableVariableIds.join("|")}`;
  $: if (selectionKey !== currentSelectionKey) {
    currentSelectionKey = selectionKey;
    setRecommendedVariables();
    selectedMunicipalities = [];
    pinnedMunicipalities = [];
    hideTooltip();
  }

  $: scoreField = climateData.scoreFieldMap[hazard][dimension];
  $: hazardLabel = hazardLabels[hazard];
  $: vulnerabilityField = hazard === "heat" ? "vul_ht" : "vul_fz";
  $: availableVariables = availableVariableIds
    .map((id) => variableMetaById[id])
    .filter(Boolean);
  $: if (selectedVariables.some((id) => !availableVariableIds.includes(id))) {
    selectedVariables = [...defaultVariablesFor(dimension, hazard)];
  }
</script>

<svelte:head>
  <title>MAPC Climate Vulnerability Explorer</title>
  <meta
    name="description"
    content="Interactive Svelte and D3 small-multiple scatter plots for MAPC climate vulnerability indicators at the municipality level."
  />
</svelte:head>

<main class="page">
    <ControlPanel
      {hazard}
      {dimension}
      {selectedVariables}
      {availableVariables}
      maxVariables={4}
      onHazardChange={(value) => (hazard = value)}
      onDimensionChange={(value) => (dimension = value)}
      onToggleVariable={toggleVariable}
    onUseRecommended={setRecommendedVariables}
    onClearSelection={clearHighlights}
    {selectedMunicipalities}
    {pinnedMunicipalities}
  />

  <section class="workspace">
    <VulnerabilityBarChart
      municipalities={climateData.municipalities}
      {vulnerabilityField}
      {hazardLabel}
      {selectedMunicipalities}
      {pinnedMunicipalities}
      {hoveredMunicipality}
      onSelectMunicipalities={selectMunicipalities}
      onTogglePin={togglePin}
      onClearSelection={clearSelectionOnly}
    />

    <section class="plot-panel">
      <ScatterPlotGrid
        municipalities={climateData.municipalities}
        {selectedVariables}
        {variableMetaById}
        {scoreField}
        {dimension}
        {hazardLabel}
        {selectedMunicipalities}
        {pinnedMunicipalities}
        {hoveredMunicipality}
        onSelectMunicipalities={selectMunicipalities}
        onTogglePin={togglePin}
        onClearSelection={clearSelectionOnly}
        onHover={showTooltip}
        onLeave={hideTooltip}
      />
    </section>
  </section>

  <Tooltip {tooltip} />
</main>

<style>
  .page {
    width: min(calc(100% - 2rem), var(--page-width));
    margin: 0 auto;
    padding: 1.35rem 0 2rem;
  }

  .workspace {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: minmax(300px, 0.88fr) minmax(0, 1.62fr);
    gap: 1rem;
    margin-top: 1rem;
  }

  .plot-panel {
    border-radius: 28px;
    border: 1px solid rgba(52, 76, 93, 0.11);
    background: var(--panel-bg);
    box-shadow: var(--shadow);
    backdrop-filter: blur(14px);
    padding: 1.1rem;
  }

  @media (max-width: 980px) {
    .workspace {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 640px) {
    .page {
      width: min(calc(100% - 1rem), var(--page-width));
      padding-top: 1rem;
    }
  }
</style>
