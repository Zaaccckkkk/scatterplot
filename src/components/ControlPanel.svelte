<script>
  import { dimensionLabel } from "../utils.js";

  export let hazard = "heat";
  export let dimension = "exposure";
  export let selectedVariables = [];
  export let variableMeta = [];
  export let rankings = {};
  export let onHazardChange = () => {};
  export let onDimensionChange = () => {};
  export let onToggleVariable = () => {};
  export let onUseRecommended = () => {};
  export let onClearSelection = () => {};
  export let selectedMunicipality = null;

  const hazards = [
    { id: "heat", label: "Heat" },
    { id: "flood", label: "Flood" },
  ];

  const dimensions = [
    { id: "exposure", label: "Exposure" },
    { id: "sensitivity", label: "Sensitivity" },
    { id: "adaptive_incapacity", label: "Adaptive incapacity" },
  ];

  $: rankedIds = rankings?.[hazard]?.[dimension] ?? [];
  $: orderedVariables = [
    ...variableMeta.filter((item) => selectedVariables.includes(item.id)),
    ...rankedIds
      .map((id) => variableMeta.find((item) => item.id === id))
      .filter((item) => item && !selectedVariables.includes(item.id)),
    ...variableMeta.filter(
      (item) =>
        !selectedVariables.includes(item.id) && !rankedIds.includes(item.id),
    ),
  ];
</script>

<section class="panel">
  <div class="panel-heading">
    <div>
      <p class="eyebrow">Interactive controls</p>
      <h2>Choose the view</h2>
    </div>
    <button class="ghost-button" type="button" on:click={onUseRecommended}>
      Use recommended 4
    </button>
  </div>

  <div class="control-group">
    <span class="group-label">Hazard</span>
    <div class="pill-row">
      {#each hazards as item}
        <button
          type="button"
          class:active={hazard === item.id}
          on:click={() => onHazardChange(item.id)}
        >
          {item.label}
        </button>
      {/each}
    </div>
  </div>

  <div class="control-group">
    <span class="group-label">Vulnerability dimension</span>
    <div class="pill-row">
      {#each dimensions as item}
        <button
          type="button"
          class:active={dimension === item.id}
          on:click={() => onDimensionChange(item.id)}
        >
          {item.label}
        </button>
      {/each}
    </div>
  </div>

  <div class="control-group">
    <div class="group-headline">
      <span class="group-label">Variables</span>
      <span class="selection-count">
        {selectedVariables.length} selected
      </span>
    </div>
    <p class="hint">
      The default set is the strongest municipality-level associations for
      {hazard} {dimensionLabel(dimension).toLowerCase()} with broad data
      coverage.
    </p>
    <div class="variable-list">
      {#each orderedVariables as item}
        <label class:selected={selectedVariables.includes(item.id)}>
          <input
            type="checkbox"
            checked={selectedVariables.includes(item.id)}
            on:change={() => onToggleVariable(item.id)}
          />
          <span class="variable-copy">
            <span class="variable-label">{item.shortLabel}</span>
            <span class="variable-meta">
              {Math.round(item.coverageRate * 100)}% coverage
            </span>
            <span class="variable-description">{item.description}</span>
          </span>
        </label>
      {/each}
    </div>
  </div>

  <div class="selection-box">
    <div>
      <span class="group-label">Linked selection</span>
      <p>
        {#if selectedMunicipality}
          {selectedMunicipality} is pinned across all plots.
        {:else}
          Click any municipality dot to keep it highlighted.
        {/if}
      </p>
    </div>
    <button
      type="button"
      class="ghost-button"
      disabled={!selectedMunicipality}
      on:click={onClearSelection}
    >
      Reset selection
    </button>
  </div>
</section>

<style>
  .panel {
    padding: 1.4rem;
    border-radius: 24px;
    background: rgba(252, 251, 248, 0.78);
    border: 1px solid rgba(62, 78, 90, 0.12);
    box-shadow: 0 16px 36px rgba(43, 58, 70, 0.08);
    backdrop-filter: blur(14px);
  }

  .panel-heading,
  .group-headline,
  .selection-box {
    display: flex;
    gap: 1rem;
    align-items: center;
    justify-content: space-between;
  }

  .panel-heading {
    margin-bottom: 1.2rem;
  }

  .eyebrow,
  .group-label,
  .selection-count {
    margin: 0;
    font-size: 0.76rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #6f8088;
  }

  h2 {
    margin: 0.2rem 0 0;
    font-family: "Iowan Old Style", "Georgia", serif;
    font-size: 1.5rem;
    font-weight: 600;
    color: #21313b;
  }

  .control-group + .control-group,
  .selection-box {
    margin-top: 1.25rem;
  }

  .pill-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
    margin-top: 0.6rem;
  }

  .pill-row button,
  .ghost-button {
    border-radius: 999px;
    border: 1px solid rgba(52, 76, 93, 0.16);
    background: rgba(255, 255, 255, 0.86);
    color: #233540;
    padding: 0.58rem 0.95rem;
    cursor: pointer;
    transition:
      transform 140ms ease,
      background 140ms ease,
      border-color 140ms ease;
  }

  .pill-row button:hover,
  .ghost-button:hover:enabled {
    transform: translateY(-1px);
    border-color: rgba(52, 76, 93, 0.32);
  }

  .pill-row button.active {
    background: #1e6f74;
    border-color: #1e6f74;
    color: #f4faf9;
  }

  .ghost-button {
    font-size: 0.92rem;
  }

  .ghost-button:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .hint {
    margin: 0.45rem 0 0.85rem;
    color: #536570;
    font-size: 0.95rem;
  }

  .variable-list {
    display: grid;
    gap: 0.7rem;
    max-height: 26rem;
    overflow: auto;
    padding-right: 0.35rem;
  }

  label {
    display: flex;
    gap: 0.7rem;
    align-items: flex-start;
    padding: 0.75rem 0.8rem;
    border-radius: 18px;
    border: 1px solid rgba(52, 76, 93, 0.1);
    background: rgba(255, 255, 255, 0.72);
    cursor: pointer;
    transition:
      border-color 140ms ease,
      transform 140ms ease,
      background 140ms ease;
  }

  label:hover {
    transform: translateY(-1px);
    border-color: rgba(52, 76, 93, 0.22);
  }

  label.selected {
    border-color: rgba(30, 111, 116, 0.44);
    background: rgba(231, 245, 245, 0.92);
  }

  input {
    margin-top: 0.24rem;
    accent-color: #1e6f74;
  }

  .variable-copy {
    display: grid;
    gap: 0.12rem;
  }

  .variable-label {
    font-weight: 600;
    color: #21313b;
  }

  .variable-meta,
  .variable-description,
  .selection-box p {
    color: #60717c;
    font-size: 0.9rem;
    margin: 0;
  }

  .selection-box {
    padding: 0.95rem 1rem;
    border-radius: 20px;
    border: 1px solid rgba(200, 93, 66, 0.18);
    background: rgba(249, 238, 232, 0.72);
  }

  @media (max-width: 900px) {
    .panel-heading,
    .selection-box {
      align-items: flex-start;
      flex-direction: column;
    }
  }
</style>
