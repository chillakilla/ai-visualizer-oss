import { getVisualizerStateLabel } from "../state-meta";
import { ORB_STYLES } from "./orb-styles";

import type { AIState } from "../../core/types";
import type { VisualizerRenderer } from "../renderer";

export function createOrbRenderer(root: ShadowRoot): VisualizerRenderer {
  root.innerHTML = `
    <style>
      ${ORB_STYLES}
    </style>

    <div
      class="visualizer"
      role="status"
      aria-live="polite"
    >
      <div class="orb-shell" aria-hidden="true">
        <div class="orb-aura"></div>
        <div class="orb-ring"></div>
        <div class="orb-core"></div>
      </div>

      <div class="label"></div>
    </div>
  `;

  const visualizer = root.querySelector<HTMLElement>(".visualizer");

  const label = root.querySelector<HTMLElement>(".label");

  let destroyed = false;

  function render(state: AIState): void {
    if (destroyed || !visualizer || !label) {
      return;
    }

    const displayLabel = getVisualizerStateLabel(state);

    visualizer.dataset.state = state;

    visualizer.setAttribute(
      "aria-label",
      `AI state: ${displayLabel.toLowerCase()}`,
    );

    label.textContent = displayLabel;
  }

  function destroy(): void {
    if (destroyed) {
      return;
    }

    destroyed = true;

    root.replaceChildren();
  }

  return {
    render,
    destroy,
  };
}
