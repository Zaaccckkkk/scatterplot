<script>
  import { dimensionLabel } from "../utils.js";

  export let hazard = "heat";
  export let dimension = "exposure";
  export let selectedVariables = [];
  export let availableVariables = [];
  export let maxVariables = 4;
  export let onHazardChange = () => {};
  export let onDimensionChange = () => {};
  export let onToggleVariable = () => {};
  export let onUseRecommended = () => {};
  export let onClearSelection = () => {};
  export let selectedMunicipalities = [];
  export let pinnedMunicipalities = [];

  const hazards = [
    { id: "heat", label: "Heat" },
    { id: "flood", label: "Flood" },
  ];

  const dimensions = [
    { id: "exposure", label: "Exposure" },
    { id: "sensitivity", label: "Sensitivity" },
    { id: "adaptive_incapacity", label: "Adaptive Incapacity" },
  ];

  let variableMenuOpen = false;
</script>

<section class="panel">
  <div class="control-strip">
    <div class="control-cluster">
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

    <div class="control-cluster">
      <span class="group-label">Dimension</span>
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

    <div class="control-cluster variable-cluster">
      <span class="group-label">Variables</span>
      <details class="variable-dropdown" bind:open={variableMenuOpen}>
        <summary>
          <span>{selectedVariables.length} selected</span>
          <strong>{dimensionLabel(dimension)}</strong>
        </summary>
        <div class="dropdown-menu">
          <div class="dropdown-actions">
            <button class="ghost-button" type="button" on:click={onUseRecommended}>
              Use defaults
            </button>
            <span class="selection-count">
              {selectedVariables.length} of {Math.min(availableVariables.length, maxVariables)}
            </span>
          </div>

          <div class="variable-list">
            {#each availableVariables as item}
              <label class:selected={selectedVariables.includes(item.id)}>
                <input
                  type="checkbox"
                  checked={selectedVariables.includes(item.id)}
                  disabled={!selectedVariables.includes(item.id) && selectedVariables.length >= maxVariables}
                  on:change={() => onToggleVariable(item.id)}
                />
                <span class="variable-copy">
                  <span class="variable-label">{item.shortLabel}</span>
                  <span class="variable-meta">
                    {Math.round(item.coverageRate * 100)}% coverage
                  </span>
                </span>
              </label>
            {/each}
          </div>
          <p class="limit-note">Choose up to {maxVariables} variables.</p>
        </div>
      </details>
    </div>

    <div class="control-cluster actions-cluster">
      <span class="group-label">Highlights</span>
      <div class="status-line">
        <span>{pinnedMunicipalities.length} pinned</span>
        <span>{selectedMunicipalities.length} selected</span>
      </div>
      <button
        type="button"
        class="ghost-button"
        disabled={!selectedMunicipalities.length && !pinnedMunicipalities.length}
        on:click={onClearSelection}
      >
        Reset
      </button>
    </div>
  </div>
</section>

<style>
  .panel {
    position: relative;
    z-index: 40;
    isolation: isolate;
    overflow: visible;
    padding: 0.9rem 1rem;
    border-radius: 20px;
    background: rgba(252, 251, 248, 0.82);
    border: 1px solid rgba(62, 78, 90, 0.12);
    box-shadow: 0 14px 30px rgba(43, 58, 70, 0.07);
    backdrop-filter: blur(14px);
  }

  .control-strip,
  .control-cluster,
  .dropdown-actions {
    display: flex;
    gap: 1rem;
    align-items: center;
  }

  .group-label,
  .selection-count {
    margin: 0;
    font-size: 0.76rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #6f8088;
  }

  .control-strip {
    flex-wrap: wrap;
    justify-content: space-between;
  }

  .control-cluster {
    flex-wrap: wrap;
  }

  .variable-cluster {
    position: relative;
    z-index: 80;
  }

  .pill-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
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

  .variable-dropdown {
    position: relative;
    z-index: 120;
  }

  .variable-dropdown summary {
    display: flex;
    gap: 0.75rem;
    align-items: center;
    list-style: none;
    cursor: pointer;
    padding: 0.58rem 0.95rem;
    border-radius: 999px;
    border: 1px solid rgba(52, 76, 93, 0.16);
    background: rgba(255, 255, 255, 0.86);
    color: #233540;
  }

  .variable-dropdown summary::-webkit-details-marker {
    display: none;
  }

  .variable-dropdown[open] summary {
    border-color: rgba(30, 111, 116, 0.35);
    background: rgba(231, 245, 245, 0.92);
  }

  .dropdown-menu {
    position: absolute;
    top: calc(100% + 0.5rem);
    left: 0;
    z-index: 1200;
    width: min(360px, calc(100vw - 2rem));
    padding: 0.85rem;
    border-radius: 18px;
    border: 1px solid rgba(52, 76, 93, 0.12);
    background: rgba(255, 255, 255, 0.96);
    box-shadow: 0 20px 40px rgba(43, 58, 70, 0.12);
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

  .dropdown-actions {
    justify-content: space-between;
    margin-bottom: 0.75rem;
  }

  .variable-list {
    display: grid;
    gap: 0.7rem;
    max-height: 18rem;
    overflow: auto;
    padding-right: 0.35rem;
  }

  .limit-note {
    margin: 0.7rem 0 0;
    color: #60717c;
    font-size: 0.82rem;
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
  .status-line {
    color: #60717c;
    font-size: 0.85rem;
    margin: 0;
  }

  .actions-cluster {
    margin-left: auto;
  }

  .status-line {
    display: flex;
    gap: 0.65rem;
  }

  @media (max-width: 900px) {
    .control-strip {
      align-items: flex-start;
      flex-direction: column;
    }
  }
</style>
