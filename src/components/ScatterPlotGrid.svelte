<script>
  import ScatterPlot from "./ScatterPlot.svelte";

  export let municipalities = [];
  export let selectedVariables = [];
  export let variableMetaById = {};
  export let scoreField = "";
  export let dimension = "exposure";
  export let hazardLabel = "Heat";
  export let selectedMunicipalities = [];
  export let pinnedMunicipalities = [];
  export let hoveredMunicipality = null;
  export let onSelectMunicipalities = () => {};
  export let onTogglePin = () => {};
  export let onClearSelection = () => {};
  export let onHover = () => {};
  export let onLeave = () => {};
</script>

{#if selectedVariables.length}
  <section class="plot-grid">
    {#each selectedVariables as variableId}
      <ScatterPlot
        municipalities={municipalities}
        variable={variableMetaById[variableId]}
        {scoreField}
        {dimension}
        {hazardLabel}
        {selectedMunicipalities}
        {pinnedMunicipalities}
        {hoveredMunicipality}
        {onSelectMunicipalities}
        {onTogglePin}
        {onClearSelection}
        {onHover}
        {onLeave}
      />
    {/each}
  </section>
{:else}
  <div class="empty-state">
    <h3>Select at least one variable</h3>
    <p>
      The scatter-plot grid appears here once one or more indicators are
      checked in the control panel.
    </p>
  </div>
{/if}

<style>
  .plot-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 1rem;
  }

  .empty-state {
    padding: 2rem;
    border-radius: 22px;
    border: 1px dashed rgba(52, 76, 93, 0.26);
    background: rgba(255, 255, 255, 0.65);
  }

  .empty-state h3,
  .empty-state p {
    margin: 0;
  }

  .empty-state p {
    margin-top: 0.45rem;
    color: #61727d;
  }
</style>
