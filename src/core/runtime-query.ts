import { parseRuntimeSourceState, type RuntimeSourceState } from "./runtime-state";

export const GET_RUNTIME_STATES_MESSAGE = "AI_VISUALIZER_GET_RUNTIME_STATES";

export interface GetRuntimeStatesMessage {
  type: typeof GET_RUNTIME_STATES_MESSAGE;
}

export interface GetRuntimeStatesResponse {
  states: RuntimeSourceState[];
}

export function createGetRuntimeStatesMessage(): GetRuntimeStatesMessage {
  return {
    type: GET_RUNTIME_STATES_MESSAGE,
  };
}

export function isGetRuntimeStatesMessage(
  value: unknown,
): value is GetRuntimeStatesMessage {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const message = value as Partial<GetRuntimeStatesMessage>;

  return !Array.isArray(value) && Object.keys(value).length === 1 &&
    message.type === GET_RUNTIME_STATES_MESSAGE;
}

export function createGetRuntimeStatesResponse(
  states: RuntimeSourceState[],
): GetRuntimeStatesResponse {
  return {
    states,
  };
}

export async function requestRuntimeStates(): Promise<RuntimeSourceState[]> {
  const response: unknown = await chrome.runtime.sendMessage(
    createGetRuntimeStatesMessage(),
  );

  if (typeof response !== "object" || response === null) {
    return [];
  }

  const candidate = response as Partial<GetRuntimeStatesResponse>;

  if (!Array.isArray(candidate.states)) {
    return [];
  }

  return candidate.states.map(parseRuntimeSourceState).filter((state): state is RuntimeSourceState => state !== null);
}
