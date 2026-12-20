import { getVisualizerStateLabel } from "../state-meta";
import { HEARTBEAT_STYLES } from "./heartbeat-styles";

import type { AIState } from "../../core/types";
import type { VisualizerRenderer } from "../renderer";

const HEARTBEAT_PATH = "M0 16 H22 L28 16 L34 5 L42 27 L50 10 L57 16 H120";

export function createHeartbeatRenderer(root: ShadowRoot): VisualizerRenderer {
  root.innerHTML = `
    <style>
      ${HEARTBEAT_STYLES}
    </style>

    <div
      class="visualizer"
      role="status"
      aria-live="polite"
    >
      <div class="heartbeat-shell" aria-hidden="true">
        <svg
          class="heartbeat-svg"
          viewBox="0 0 120 32"
          preserveAspectRatio="none"
        >
          <path
            class="heartbeat-track"
            d="${HEARTBEAT_PATH}"
          ></path>

          <path
            class="heartbeat-pulse"
            d="${HEARTBEAT_PATH}"
          ></path>
        </svg>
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
