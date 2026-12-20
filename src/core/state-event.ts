import { isAIState, isStateTimestamp } from "./state";
import type { AIProvider, AIState, AIStateEvent } from "./types";

export function createAIStateEvent(
  provider: AIProvider,
  previousState: AIState | null,
  state: AIState,
): AIStateEvent {
  return { version: 1, provider, previousState, state, timestamp: Date.now() };
}

export function isAIStateEvent(value: unknown): value is AIStateEvent {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const event = value as Partial<AIStateEvent>;
  return Object.keys(value).length === 5 && event.version === 1 &&
    event.provider === "chatgpt" && isAIState(event.state) &&
    (event.previousState === null || isAIState(event.previousState)) &&
    isStateTimestamp(event.timestamp);
}
