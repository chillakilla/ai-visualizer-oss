import type { AIState } from "../core/types";

export type VisualizerRendererType =
  | "orb"
  | "minimal"
  | "heartbeat"
  | "core"
  | "reactor";

export const DEFAULT_VISUALIZER_RENDERER: VisualizerRendererType = "orb";

export interface VisualizerRenderer {
  render: (state: AIState) => void;
  destroy: () => void;
}
