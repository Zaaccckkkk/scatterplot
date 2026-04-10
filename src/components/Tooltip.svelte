<script>
  import { formatNumber, dimensionLabel } from "../utils.js";

  export let tooltip = null;
</script>

{#if tooltip}
  <div
    class="tooltip"
    style={`left:${tooltip.x}px; top:${tooltip.y}px;`}
    role="status"
    aria-live="polite"
  >
    <div class="tooltip-muni">{tooltip.municipality}</div>
    <div class="tooltip-line">
      <span>{tooltip.variableLabel}</span>
      <strong>{formatNumber(tooltip.xValue)}</strong>
    </div>
    <div class="tooltip-line">
      <span>{dimensionLabel(tooltip.dimension)} score</span>
      <strong>{formatNumber(tooltip.yValue)}</strong>
    </div>
    <div class="tooltip-meta">
      {tooltip.hazardLabel} hazard · {dimensionLabel(tooltip.dimension)}
    </div>
  </div>
{/if}

<style>
  .tooltip {
    position: fixed;
    z-index: 40;
    width: min(260px, calc(100vw - 32px));
    padding: 0.8rem 0.9rem;
    border-radius: 16px;
    border: 1px solid rgba(34, 58, 74, 0.14);
    background: rgba(18, 31, 39, 0.92);
    color: #f4f6f5;
    box-shadow: 0 18px 42px rgba(18, 31, 39, 0.24);
    pointer-events: none;
    transform: translate3d(0, 0, 0);
  }

  .tooltip-muni {
    font-size: 1rem;
    font-weight: 700;
    margin-bottom: 0.45rem;
  }

  .tooltip-line {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem;
    font-size: 0.9rem;
    color: rgba(244, 246, 245, 0.94);
  }

  .tooltip-line strong {
    font-size: 0.95rem;
  }

  .tooltip-meta {
    margin-top: 0.6rem;
    padding-top: 0.55rem;
    border-top: 1px solid rgba(244, 246, 245, 0.16);
    font-size: 0.78rem;
    letter-spacing: 0.02em;
    color: rgba(244, 246, 245, 0.74);
    text-transform: uppercase;
  }
 </style>
