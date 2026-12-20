import { sendStateToRuntime } from "./core/runtime-message";

import { INITIAL_AI_STATE } from "./core/state";

import { createAIStateEvent } from "./core/state-event";

import { startChatGPTStateDetector } from "./providers/chatgpt";

import { startOverlayVisualizer } from "./visualizer/overlay";

import type { AIStateEvent } from "./core/types";

console.info("[AI Visualizer] content loaded");

const overlay = startOverlayVisualizer();

function publishState(event: AIStateEvent): void {
  // Keep state delivery inside the isolated content-script module, not the page DOM.
  overlay.setState(event.state);
  console.info(`[AI Visualizer] ${event.previousState ?? "INIT"} -> ${event.state}`, event);
  sendStateToRuntime(event);
}

publishState(createAIStateEvent("chatgpt", null, INITIAL_AI_STATE));

startChatGPTStateDetector((previousState, state) => {
  publishState(createAIStateEvent("chatgpt", previousState, state));
});
