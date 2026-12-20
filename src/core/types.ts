export type AIProvider = "chatgpt";

export type AIState = "IDLE" | "THINKING" | "ANSWERING" | "COMPLETE";

export interface AIStateEvent {
  version: 1;
  provider: AIProvider;
  previousState: AIState | null;
  state: AIState;
  timestamp: number;
}
