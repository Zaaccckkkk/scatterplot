<script>
  import { onDestroy, onMount, tick } from "svelte";
  import * as d3 from "d3";
  import { dimensionLabel, formatNumber } from "../utils.js";

  export let municipalities = [];
  export let variable = null;
  export let scoreField = "";
  export let dimension = "exposure";
  export let hazardLabel = "Heat";
  export let selectedMunicipality = null;
  export let hoveredMunicipality = null;
  export let onToggleSelection = () => {};
  export let onHover = () => {};
  export let onLeave = () => {};

  const margin = {
    top: 18,
    right: 18,
    bottom: 52,
    left: 58,
  };
  const height = 280;

  let container;
  let width = 340;
  let xAxisGroup;
  let yAxisGroup;
  let resizeObserver;

  function expandExtent(extent) {
    const [min, max] = extent;
    if (min === max) {
      const bump = Math.abs(min || 1) * 0.08;
      return [min - bump, max + bump];
    }

    return extent;
  }

  $: points = municipalities
    .map((row) => ({
      municipality: row.municipality,
      x: row[variable.id],
      y: row[scoreField],
    }))
    .filter((row) => row.x !== null && row.y !== null);

  $: plotWidth = Math.max(width - margin.left - margin.right, 80);
  $: plotHeight = height - margin.top - margin.bottom;
  $: xDomain = expandExtent(d3.extent(points, (row) => row.x));
  $: yDomain = expandExtent(d3.extent(points, (row) => row.y));
  $: xScale = d3.scaleLinear().domain(xDomain).nice().range([0, plotWidth]);
  $: yScale = d3.scaleLinear().domain(yDomain).nice().range([plotHeight, 0]);

  async function renderAxes() {
    await tick();

    if (!xAxisGroup || !yAxisGroup) {
      return;
    }

    d3.select(xAxisGroup)
      .call(d3.axisBottom(xScale).ticks(5).tickSizeOuter(0))
      .call((group) => group.selectAll("text").attr("fill", "#687983"))
      .call((group) => group.selectAll("line, path").attr("stroke", "#bcc8cf"));

    d3.select(yAxisGroup)
      .call(d3.axisLeft(yScale).ticks(5).tickSizeOuter(0))
      .call((group) => group.selectAll("text").attr("fill", "#687983"))
      .call((group) => group.selectAll("line, path").attr("stroke", "#bcc8cf"));
  }

  $: if (points.length) {
    renderAxes();
  }

  function handleDotEnter(event, point) {
    onHover({
      x: event.clientX + 18,
      y: event.clientY + 18,
      municipality: point.municipality,
      variableLabel: variable.shortLabel,
      xValue: point.x,
      yValue: point.y,
      hazardLabel,
      dimension,
    });
  }

  function handleMouseLeave() {
    onLeave();
  }

  function handlePlotClick() {
    onToggleSelection(null);
  }

  function handlePlotKeydown(event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handlePlotClick();
    }
  }

  function handlePointClick(event, municipality) {
    event.stopPropagation();
    onToggleSelection(municipality);
  }

  function handlePointKeydown(event, municipality) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onToggleSelection(municipality);
    }
  }

  onMount(() => {
    resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        width = entry.contentRect.width;
      }
    });

    resizeObserver.observe(container);
    renderAxes();
  });

  onDestroy(() => {
    resizeObserver?.disconnect();
  });
</script>

<article class="plot-card">
  <div class="plot-header">
    <div>
      <h3>{variable.shortLabel}</h3>
      <p>{points.length} municipalities with comparable data</p>
    </div>
    <span class="field-id">{variable.id}</span>
  </div>

  <div class="plot-shell" bind:this={container}>
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={`${variable.shortLabel} versus ${dimensionLabel(dimension)} score`}
    >
      <g transform={`translate(${margin.left},${margin.top})`}>
        <rect
          class="plot-background"
          x="0"
          y="0"
          width={plotWidth}
          height={plotHeight}
          fill="transparent"
          role="button"
          tabindex="0"
          aria-label="Clear the selected municipality for this scatter plot"
          on:click={handlePlotClick}
          on:keydown={handlePlotKeydown}
        />

        {#each xScale.ticks(5) as tickValue}
          <line
            class="grid-line"
            x1={xScale(tickValue)}
            x2={xScale(tickValue)}
            y1="0"
            y2={plotHeight}
          />
        {/each}

        {#each yScale.ticks(5) as tickValue}
          <line
            class="grid-line"
            x1="0"
            x2={plotWidth}
            y1={yScale(tickValue)}
            y2={yScale(tickValue)}
          />
        {/each}

        <g bind:this={xAxisGroup} transform={`translate(0,${plotHeight})`} />
        <g bind:this={yAxisGroup} />

        {#each points as point}
          {@const isSelected = selectedMunicipality === point.municipality}
          {@const isHovered = hoveredMunicipality === point.municipality}
          {@const muted =
            (selectedMunicipality || hoveredMunicipality) &&
            !isSelected &&
            !isHovered}
          <circle
            cx={xScale(point.x)}
            cy={yScale(point.y)}
            r={isSelected ? 6.2 : isHovered ? 5.6 : 4.6}
            fill={isSelected ? "#c85d42" : isHovered ? "#1e6f74" : "#1c6a70"}
            fill-opacity={muted ? 0.22 : 0.78}
            stroke={isSelected || isHovered ? "#fffaf4" : "#dfe8eb"}
            stroke-width={isSelected ? 2.1 : 1}
            class="dot"
            role="button"
            tabindex="0"
            aria-label={`Select ${point.municipality}`}
            on:mouseenter={(event) => handleDotEnter(event, point)}
            on:mousemove={(event) => handleDotEnter(event, point)}
            on:mouseleave={handleMouseLeave}
            on:click={(event) => handlePointClick(event, point.municipality)}
            on:keydown={(event) => handlePointKeydown(event, point.municipality)}
          />
        {/each}

        <text class="axis-label axis-label-x" x={plotWidth / 2} y={plotHeight + 40}>
          {variable.shortLabel}
        </text>
        <text
          class="axis-label axis-label-y"
          x={-plotHeight / 2}
          y={-40}
          transform="rotate(-90)"
        >
          {dimensionLabel(dimension)} score
        </text>
      </g>
    </svg>
  </div>

  <p class="plot-note">
    Missing values are omitted. Current range: {formatNumber(xDomain[0])} to
    {formatNumber(xDomain[1])}.
  </p>
</article>

<style>
  .plot-card {
    padding: 1rem;
    border-radius: 22px;
    background: rgba(255, 255, 255, 0.86);
    border: 1px solid rgba(60, 82, 96, 0.11);
    box-shadow: 0 14px 34px rgba(43, 58, 70, 0.08);
  }

  .plot-header {
    display: flex;
    gap: 1rem;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 0.6rem;
  }

  h3 {
    margin: 0;
    font-size: 1.03rem;
    line-height: 1.25;
    color: #21313b;
  }

  .plot-header p,
  .plot-note {
    margin: 0.2rem 0 0;
    color: #61727d;
    font-size: 0.9rem;
  }

  .field-id {
    padding: 0.28rem 0.54rem;
    border-radius: 999px;
    background: rgba(241, 214, 204, 0.7);
    color: #8b4736;
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .plot-shell {
    width: 100%;
    min-height: 280px;
  }

  svg {
    width: 100%;
    height: 280px;
    display: block;
  }

  .grid-line {
    stroke: rgba(140, 158, 168, 0.18);
    stroke-width: 1;
  }

  .plot-background {
    outline: none;
  }

  .axis-label {
    fill: #4f616b;
    font-size: 0.82rem;
    text-anchor: middle;
  }

  .dot {
    cursor: pointer;
    transition:
      r 140ms ease,
      fill-opacity 140ms ease;
  }

  .plot-note {
    margin-top: 0.55rem;
  }
</style>
