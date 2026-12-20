import { isAIStateRuntimeMessage } from "./core/runtime-message";

import {
  createGetRuntimeStatesResponse,
  isGetRuntimeStatesMessage,
} from "./core/runtime-query";

import { parseRuntimeSourceState, type RuntimeSourceState } from "./core/runtime-state";
import { trustedStateTabId, isTrustedQuerySender } from "./core/runtime-sender";

const SESSION_STORAGE_KEY = "aiVisualizerRuntimeStates";

const runtimeStates = new Map<number, RuntimeSourceState>();

function getRuntimeSnapshot(): RuntimeSourceState[] {
  return Array.from(runtimeStates.values());
}

async function persistRuntimeStates(): Promise<void> {
  await chrome.storage.session.set({
    [SESSION_STORAGE_KEY]: getRuntimeSnapshot(),
  });
}

async function restoreRuntimeStates(): Promise<void> {
  const result = await chrome.storage.session.get(SESSION_STORAGE_KEY);

  const stored = result[SESSION_STORAGE_KEY];

  if (!Array.isArray(stored)) {
    if (stored !== undefined) await persistRuntimeStates();
    return;
  }

  for (const item of stored) {
    const state = parseRuntimeSourceState(item);
    if (state) runtimeStates.set(state.tabId, state);
  }

  // Rewrite only validated state fields, removing any stale extra data.
  await persistRuntimeStates();
  console.info("[AI Visualizer][Runtime] restored", getRuntimeSnapshot());
}

function persistSnapshot(): void {
  void persistRuntimeStates().catch((error: unknown) => {
    console.warn("[AI Visualizer][Runtime] failed to persist state", error);
  });
}

function logSnapshot(): void {
  console.info("[AI Visualizer][Runtime] snapshot", getRuntimeSnapshot());
}

const restorePromise = restoreRuntimeStates().catch((error: unknown) => {
  console.warn("[AI Visualizer][Runtime] failed to restore state", error);
});

chrome.runtime.onMessage.addListener(
  (message: unknown, sender, sendResponse) => {
    if (isAIStateRuntimeMessage(message)) {
      const tabId = trustedStateTabId(sender, chrome.runtime.id);

      if (tabId === null) {
        return;
      }

      const event = message.payload;

      void restorePromise.then(() => {
        runtimeStates.set(tabId, {
          tabId,
          provider: event.provider,
          state: event.state,
          previousState: event.previousState,
          updatedAt: event.timestamp,
        });

        persistSnapshot();

        console.info("[AI Visualizer][Runtime]", {
          tabId,
          provider: event.provider,
          previousState: event.previousState,
          state: event.state,
          timestamp: event.timestamp,
        });

        logSnapshot();
      });

      return;
    }

    if (isGetRuntimeStatesMessage(message) &&
        isTrustedQuerySender(sender, chrome.runtime.id, chrome.runtime.getURL("popup.html"))) {
      void restorePromise.then(() => {
        const response = createGetRuntimeStatesResponse(getRuntimeSnapshot());

        console.info("[AI Visualizer][Runtime] state query", response);

        sendResponse(response);
      });

      return true;
    }
  },
);

chrome.tabs.onRemoved.addListener((tabId) => {
  void restorePromise.then(() => {
    if (!runtimeStates.has(tabId)) {
      return;
    }

    runtimeStates.delete(tabId);

    persistSnapshot();

    console.info("[AI Visualizer][Runtime] removed tab", tabId);

    logSnapshot();
  });
});

console.info("[AI Visualizer] background loaded");
