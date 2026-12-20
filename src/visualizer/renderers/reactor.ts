import { getVisualizerStateLabel } from "../state-meta";
import { REACTOR_STYLES } from "./reactor-styles";

import type { AIState } from "../../core/types";
import type { VisualizerRenderer } from "../renderer";

export function createReactorRenderer(root: ShadowRoot): VisualizerRenderer {
  root.innerHTML = `
    <style>
      ${REACTOR_STYLES}
    </style>

    <div
      class="visualizer"
      role="status"
      aria-live="polite"
    >
      <div class="reactor-shell" aria-hidden="true">
        <div class="reactor-bloom"></div>
        <div class="reactor-complete-wave"></div>

        <div class="reactor-rings">
          <div class="reactor-ring ring-a"></div>
          <div class="reactor-ring ring-b"></div>
          <div class="reactor-ring ring-c"></div>
        </div>

        <div class="reactor-core"></div>
      </div>

      <div class="label"></div>
    </div>
  `;

  const visualizer = root.querySelector<HTMLElement>(".visualizer");

  const label = root.querySelector<HTMLElement>(".label");

  const rings = root.querySelector<HTMLElement>(".reactor-rings");

  let destroyed = false;

  /*
   * One continuous orbit animation.
   *
   * State changes only alter playback speed,
   * so the current angle is always preserved.
   */
  const ringAnimation = rings?.animate(
    [
      {
        transform: "rotate(0deg)",
      },
      {
        transform: "rotate(360deg)",
      },
    ],
    {
      duration: 12000,
      iterations: Infinity,
      easing: "linear",
    },
  );

  function updateRingSpeed(state: AIState): void {
    if (!ringAnimation) {
      return;
    }

    switch (state) {
      case "IDLE":
        ringAnimation.updatePlaybackRate(1);
        break;

      case "THINKING":
        ringAnimation.updatePlaybackRate(1.5);
        break;

      case "ANSWERING":
        ringAnimation.updatePlaybackRate(10);
        break;

      case "COMPLETE":
        ringAnimation.updatePlaybackRate(2.5);
        break;
    }
  }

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

    updateRingSpeed(state);
  }

  function destroy(): void {
    if (destroyed) {
      return;
    }

    destroyed = true;

    ringAnimation?.cancel();

    root.replaceChildren();
  }

  return {
    render,
    destroy,
  };
}
