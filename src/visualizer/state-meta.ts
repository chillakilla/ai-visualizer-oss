import type { AIState } from "../core/types";

const STATE_MESSAGE_KEYS: Record<AIState, string> = {
  IDLE: "stateIdle",
  THINKING: "stateThinking",
  ANSWERING: "stateAnswering",
  COMPLETE: "stateComplete",
};

const STATE_FALLBACK_LABELS: Record<AIState, string> = {
  IDLE: "READY",
  THINKING: "THINKING",
  ANSWERING: "ANSWERING",
  COMPLETE: "COMPLETE",
};

export function getVisualizerStateLabel(state: AIState): string {
  const message = chrome.i18n.getMessage(STATE_MESSAGE_KEYS[state]);

  return message || STATE_FALLBACK_LABELS[state];
}
