<script>
  import climateData from "./data/mapc_municipal_climate.json";
  import ControlPanel from "./components/ControlPanel.svelte";
  import ScatterPlotGrid from "./components/ScatterPlotGrid.svelte";
  import Tooltip from "./components/Tooltip.svelte";
  import { dimensionLabel } from "./utils.js";

  const hazardLabels = {
    heat: "Heat",
    flood: "Flood",
  };

  let hazard = "heat";
  let dimension = "exposure";
  let selectedMunicipality = null;
  let hoveredMunicipality = null;
  let tooltip = null;
  let currentSelectionKey = "";
  let selectedVariables = [];

  const variableMetaById = Object.fromEntries(
    climateData.variableMeta.map((item) => [item.id, item]),
  );

  function recommendedVariablesFor(hazardValue, dimensionValue) {
    return climateData.defaultVariables[hazardValue][dimensionValue];
  }

  function setRecommendedVariables() {
    selectedVariables = [...recommendedVariablesFor(hazard, dimension)];
  }

  function toggleVariable(variableId) {
    if (selectedVariables.includes(variableId)) {
      selectedVariables = selectedVariables.filter((item) => item !== variableId);
      return;
    }

    selectedVariables = [...selectedVariables, variableId];
  }

  function toggleSelection(municipality) {
    if (!municipality || selectedMunicipality === municipality) {
      selectedMunicipality = null;
      return;
    }

    selectedMunicipality = municipality;
  }

  function showTooltip(nextTooltip) {
    hoveredMunicipality = nextTooltip.municipality;
    tooltip = nextTooltip;
  }

  function hideTooltip() {
    hoveredMunicipality = null;
    tooltip = null;
  }

  $: selectionKey = `${hazard}:${dimension}`;
  $: if (selectionKey !== currentSelectionKey) {
    currentSelectionKey = selectionKey;
    setRecommendedVariables();
    selectedMunicipality = null;
    hideTooltip();
  }

  $: scoreField = climateData.scoreFieldMap[hazard][dimension];
  $: hazardLabel = hazardLabels[hazard];
  $: recommendationLabels = recommendedVariablesFor(hazard, dimension)
    .map((id) => variableMetaById[id].shortLabel)
    .join(", ");
</script>

<svelte:head>
  <title>MAPC Climate Vulnerability Explorer</title>
  <meta
    name="description"
    content="Interactive Svelte and D3 small-multiple scatter plots for MAPC climate vulnerability indicators at the municipality level."
  />
</svelte:head>

<main class="page">
  <section class="hero">
    <div class="hero-copy">
      <p class="eyebrow">MAPC climate vulnerability</p>
      <h1>Municipality patterns in heat and flood vulnerability</h1>
      <p class="lead">
        This interactive page reorganizes the MAPC climate vulnerability files
        into municipality-level summaries so you can compare how local hazard
        scores move alongside social, health, housing, and exposure indicators.
      </p>
      <p>
        In this context, climate vulnerability combines three ideas: exposure to
        a hazard, sensitivity to its impacts, and adaptive incapacity. Each dot
        below represents one municipality in the MAPC region, and every scatter
        plot asks how one contributing indicator lines up with the currently
        selected dimension score.
      </p>
      <p>
        Use the controls to switch between heat and flood, focus on a specific
        vulnerability dimension, and swap indicators in or out of the small
        multiples. Clicking a municipality keeps it highlighted across every
        plot so patterns are easier to trace.
      </p>
    </div>

    <aside class="hero-card">
      <div>
        <span class="metric-label">Current view</span>
        <strong>{hazardLabel} · {dimensionLabel(dimension)}</strong>
      </div>
      <div>
        <span class="metric-label">Municipalities</span>
        <strong>{climateData.municipalities.length}</strong>
      </div>
      <div>
        <span class="metric-label">Recommended variables</span>
        <strong>{recommendationLabels}</strong>
      </div>
    </aside>
  </section>

  <section class="explorer" aria-labelledby="explorer-title">
    <div class="section-heading">
      <div>
        <p class="eyebrow">Interactive exploration</p>
        <h2 id="explorer-title">Scatter-plot small multiples</h2>
      </div>
      <p class="section-note">
        X-axes change with the selected indicators. The y-axis always shows the
        municipality-level {hazardLabel.toLowerCase()} {dimensionLabel(dimension).toLowerCase()} score.
      </p>
    </div>

    <div class="explorer-layout">
      <ControlPanel
        {hazard}
        {dimension}
        {selectedVariables}
        variableMeta={climateData.variableMeta}
        rankings={climateData.rankedVariables}
        onHazardChange={(value) => (hazard = value)}
        onDimensionChange={(value) => (dimension = value)}
        onToggleVariable={toggleVariable}
        onUseRecommended={setRecommendedVariables}
        onClearSelection={() => toggleSelection(null)}
        {selectedMunicipality}
      />

      <div class="viz-panel">
        <div class="viz-banner">
          <div>
            <p class="eyebrow">Current lens</p>
            <h3>
              {hazardLabel} {dimensionLabel(dimension).toLowerCase()} against
              {selectedVariables.length} indicators
            </h3>
          </div>
          <p>
            Default suggestions emphasize broad municipality coverage and
            strongest association with the selected score.
          </p>
        </div>

        <ScatterPlotGrid
          municipalities={climateData.municipalities}
          {selectedVariables}
          {variableMetaById}
          {scoreField}
          {dimension}
          {hazardLabel}
          {selectedMunicipality}
          {hoveredMunicipality}
          onToggleSelection={toggleSelection}
          onHover={showTooltip}
          onLeave={hideTooltip}
        />
      </div>
    </div>
  </section>

  <section class="help-grid">
    <article class="help-card">
      <p class="eyebrow">How to read the plots</p>
      <h2>Interpretation guide</h2>
      <p>
        Every panel shares the same y-axis concept: the municipality-level score
        for the currently selected vulnerability dimension and hazard. Higher
        points indicate higher relative vulnerability on that score.
      </p>
      <p>
        The x-axis changes from panel to panel. Comparing several panels at once
        helps reveal which indicators rise or fall with the chosen score, and
        whether a municipality stands apart from its regional peers.
      </p>
    </article>

    <article class="help-card">
      <p class="eyebrow">Interaction notes</p>
      <h2>Tooltips and linked highlighting</h2>
      <p>
        Hover over a dot to see the municipality name, the selected indicator
        value, and the corresponding vulnerability score. Clicking a dot pins
        that municipality across the full grid until you click it again or use
        the reset button.
      </p>
      <p>
        Variable recommendations update whenever the hazard or dimension
        changes. Coastal storm-surge indicators remain available, but they are
        not used as defaults because their data only covers a small subset of
        municipalities.
      </p>
    </article>
  </section>

  <footer class="footer">
    <p class="eyebrow">Methodology note</p>
    <p>
      This site uses the MAPC raw CSV together with the metadata workbook. The
      original records are census tracts, so the preprocessing script aggregates
      them to municipality-level means after treating `-9` as missing data. For
      the simplified `flood` toggle, the visualization uses the fully populated
      flood-zone score family (`exp_fz`, `sens_fz`, `ac_fz`) rather than the
      sparsely populated sea-level-rise scenarios.
    </p>
    <p>
      Source files: `mapc_climate.csv`, `mapc_climate.json`, `mapc_climate.shp`,
      `mapc_climate.dbf`, and `MAPC_METADATA.xlsx`. The web app reads the
      cleaned file generated at `src/data/mapc_municipal_climate.json`.
    </p>
  </footer>

  <Tooltip {tooltip} />
</main>

<style>
  .page {
    width: min(calc(100% - 2rem), var(--page-width));
    margin: 0 auto;
    padding: 2.4rem 0 3rem;
  }

  .hero {
    display: grid;
    grid-template-columns: minmax(0, 1.45fr) minmax(260px, 0.85fr);
    gap: 1.2rem;
    align-items: stretch;
    margin-bottom: 2rem;
  }

  .hero-copy,
  .hero-card,
  .viz-panel,
  .help-card,
  .footer {
    border-radius: 28px;
    border: 1px solid rgba(52, 76, 93, 0.11);
    background: var(--panel-bg);
    box-shadow: var(--shadow);
    backdrop-filter: blur(14px);
  }

  .hero-copy {
    padding: 2rem;
  }

  .hero-card {
    padding: 1.4rem;
    display: grid;
    gap: 1rem;
    align-content: start;
    background:
      linear-gradient(180deg, rgba(28, 106, 112, 0.88), rgba(16, 53, 62, 0.92)),
      rgba(255, 255, 255, 0.1);
    color: #f4f7f6;
  }

  .metric-label {
    display: block;
    margin-bottom: 0.18rem;
    font-size: 0.76rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: rgba(244, 247, 246, 0.72);
  }

  .hero-card strong {
    font-size: 1.08rem;
    line-height: 1.4;
  }

  .eyebrow {
    margin: 0;
    color: var(--accent);
    font-size: 0.82rem;
    letter-spacing: 0.11em;
    text-transform: uppercase;
  }

  h1,
  h2,
  h3 {
    margin: 0;
    font-family: "Iowan Old Style", "Georgia", serif;
    color: #22303a;
  }

  h1 {
    margin-top: 0.35rem;
    font-size: clamp(2.4rem, 4vw, 4.1rem);
    line-height: 0.98;
    max-width: 12ch;
  }

  .lead {
    font-size: 1.12rem;
    color: #334750;
  }

  .hero-copy p:not(.eyebrow) {
    max-width: 66ch;
    color: #42555f;
  }

  .section-heading {
    display: flex;
    gap: 1rem;
    align-items: end;
    justify-content: space-between;
    margin-bottom: 1rem;
  }

  .section-note {
    max-width: 42ch;
    color: #556771;
  }

  .explorer-layout {
    display: grid;
    grid-template-columns: minmax(310px, 0.92fr) minmax(0, 1.5fr);
    gap: 1rem;
    align-items: start;
  }

  .viz-panel {
    padding: 1.1rem;
  }

  .viz-banner {
    display: flex;
    gap: 1rem;
    align-items: end;
    justify-content: space-between;
    margin-bottom: 1rem;
    padding: 1rem 1.05rem;
    border-radius: 22px;
    background: rgba(241, 246, 244, 0.85);
    border: 1px solid rgba(52, 76, 93, 0.08);
  }

  .viz-banner p,
  .help-card p,
  .footer p {
    color: #556771;
  }

  .help-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
    margin-top: 2rem;
  }

  .help-card,
  .footer {
    padding: 1.45rem 1.55rem;
  }

  .footer {
    margin-top: 1rem;
  }

  @media (max-width: 980px) {
    .hero,
    .explorer-layout,
    .help-grid {
      grid-template-columns: 1fr;
    }

    .section-heading,
    .viz-banner {
      align-items: flex-start;
      flex-direction: column;
    }
  }

  @media (max-width: 640px) {
    .page {
      width: min(calc(100% - 1rem), var(--page-width));
      padding-top: 1rem;
    }

    .hero-copy,
    .help-card,
    .footer {
      padding: 1.25rem;
    }
  }
</style>
