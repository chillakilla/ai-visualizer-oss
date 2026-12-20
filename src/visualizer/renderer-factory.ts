import { createHeartbeatRenderer } from "./renderers/heartbeat";
import { createMinimalRenderer } from "./renderers/minimal";
import { createCoreRenderer } from "./renderers/core";
import { createOrbRenderer } from "./renderers/orb";
import { createReactorRenderer } from "./renderers/reactor";

import {
  DEFAULT_VISUALIZER_RENDERER,
  type VisualizerRenderer,
  type VisualizerRendererType,
} from "./renderer";

export function createVisualizerRenderer(
  root: ShadowRoot,
  type: VisualizerRendererType = DEFAULT_VISUALIZER_RENDERER,
): VisualizerRenderer {
  switch (type) {
    case "orb":
      return createOrbRenderer(root);

    case "minimal":
      return createMinimalRenderer(root);

    case "heartbeat":
      return createHeartbeatRenderer(root);

    case "core":
      return createCoreRenderer(root);
    case "reactor":
      return createReactorRenderer(root);
  }
}
