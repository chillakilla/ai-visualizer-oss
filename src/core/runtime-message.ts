import type { AIStateEvent } from "./types";
import { isAIStateEvent } from "./state-event";

export const AI_STATE_RUNTIME_MESSAGE = "AI_VISUALIZER_STATE";

export interface AIStateRuntimeMessage {
  type: typeof AI_STATE_RUNTIME_MESSAGE;
  payload: AIStateEvent;
}

export function createStateRuntimeMessage(
  event: AIStateEvent,
): AIStateRuntimeMessage {
  return {
    type: AI_STATE_RUNTIME_MESSAGE,
    payload: event,
  };
}

export function sendStateToRuntime(event: AIStateEvent): void {
  const message = createStateRuntimeMessage(event);

  void chrome.runtime.sendMessage(message).catch((error: unknown) => {
    console.warn("[AI Visualizer] Failed to send state to runtime", error);
  });
}

export function isAIStateRuntimeMessage(
  value: unknown,
): value is AIStateRuntimeMessage {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const message = value as Partial<AIStateRuntimeMessage>;

  return (
    !Array.isArray(value) && Object.keys(value).length === 2 &&
    message.type === AI_STATE_RUNTIME_MESSAGE && isAIStateEvent(message.payload)
  );
}
