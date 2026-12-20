import { getVisualizerStateLabel } from "../state-meta";
import { MINIMAL_STYLES } from "./minimal-styles";

import type { AIState } from "../../core/types";
import type { VisualizerRenderer } from "../renderer";

export function createMinimalRenderer(root: ShadowRoot): VisualizerRenderer {
  root.innerHTML = `
    <style>
      ${MINIMAL_STYLES}
    </style>

    <div
      class="visualizer"
      role="status"
      aria-live="polite"
    >
      <div class="signal" aria-hidden="true">
        <span class="signal-bar"></span>
        <span class="signal-bar"></span>
        <span class="signal-bar"></span>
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
