import type { AIState } from "./types";

export const INITIAL_AI_STATE: AIState = "IDLE";

export function isAIState(value: unknown): value is AIState {
  return value === "IDLE" || value === "THINKING" ||
    value === "ANSWERING" || value === "COMPLETE";
}

export function isStateTimestamp(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}
