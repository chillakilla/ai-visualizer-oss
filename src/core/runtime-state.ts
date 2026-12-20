import type { AIProvider, AIState } from "./types";
import { isAIState, isStateTimestamp } from "./state";

export interface RuntimeSourceState {
  tabId: number;
  provider: AIProvider;
  state: AIState;
  previousState: AIState | null;
  updatedAt: number;
}

// Copy only the declared fields; do not retain arbitrary stored/message data.
export function parseRuntimeSourceState(value: unknown): RuntimeSourceState | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const item = value as Partial<RuntimeSourceState>;
  if (typeof item.tabId !== "number" || !Number.isSafeInteger(item.tabId) || item.tabId < 0 ||
      item.provider !== "chatgpt" || !isAIState(item.state) ||
      !(item.previousState === null || isAIState(item.previousState)) ||
      !isStateTimestamp(item.updatedAt)) return null;
  return { tabId: item.tabId, provider: item.provider, state: item.state,
    previousState: item.previousState, updatedAt: item.updatedAt };
}
