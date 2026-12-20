import {
  getVisualizerSettings,
  saveVisualizerSettings,
} from "./visualizer/settings";

import { createVisualizerRenderer } from "./visualizer/renderer-factory";

import type {
  VisualizerRenderer,
  VisualizerRendererType,
} from "./visualizer/renderer";

import type {
  VisualizerPosition,
  VisualizerSettings,
  VisualizerSize,
} from "./visualizer/settings";

import type { AIState } from "./core/types";
import { getVisualizerStateLabel } from "./visualizer/state-meta";

function localizeDocument(): void {
  const language = chrome.i18n.getUILanguage();

  document.documentElement.lang = language.startsWith("ko") ? "ko" : "en";

  const elements = document.querySelectorAll<HTMLElement>("[data-i18n]");

  for (const element of elements) {
    const key = element.dataset.i18n;

    if (!key) {
      continue;
    }

    const message = chrome.i18n.getMessage(key);

    if (message) {
      element.textContent = message;
    }
  }
}

localizeDocument();

const enabledToggle =
  document.querySelector<HTMLInputElement>("#enabled-toggle");

const iconOnlyToggle =
  document.querySelector<HTMLInputElement>("#icon-only-toggle");

const rendererButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>("[data-renderer]"),
);

const sizeRange = document.querySelector<HTMLInputElement>("#size-range");

const sizeValue = document.querySelector<HTMLElement>("#size-value");

const positionButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>("[data-position]"),
);

const previewHost = document.querySelector<HTMLElement>("#visualizer-preview");

const previewStateLabel = document.querySelector<HTMLElement>(
  "#preview-state-label",
);

const previewStateButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>("[data-preview-state]"),
);

const PREVIEW_STATES: readonly AIState[] = [
  "IDLE",
  "THINKING",
  "ANSWERING",
  "COMPLETE",
];

const PREVIEW_SCALE: Record<VisualizerSize, number> = {
  1: 0.68,
  2: 0.78,
  3: 0.88,
  4: 0.98,
  5: 1.08,
  6: 1.18,
};

let currentSettings: VisualizerSettings | null = null;

let saveQueue = Promise.resolve();

let previewState: AIState = "IDLE";

let previewRenderer: VisualizerRenderer | null = null;

let previewRendererType: VisualizerRendererType | null = null;

const previewRoot = previewHost
  ? previewHost.attachShadow({ mode: "open" })
  : null;

function isAIState(value: string | undefined): value is AIState {
  return typeof value === "string" && PREVIEW_STATES.includes(value as AIState);
}

function switchPreviewRenderer(type: VisualizerRendererType): void {
  if (!previewRoot) {
    return;
  }

  if (previewRenderer && previewRendererType === type) {
    previewRenderer.render(previewState);
    return;
  }

  previewRenderer?.destroy();

  previewRenderer = createVisualizerRenderer(previewRoot, type);

  previewRendererType = type;

  previewRenderer.render(previewState);
}

function renderPreview(settings: VisualizerSettings): void {
  if (!previewHost) {
    return;
  }

  previewHost.dataset.iconOnly = settings.iconOnly ? "true" : "false";

  previewHost.style.transform = `scale(${PREVIEW_SCALE[settings.size]})`;

  switchPreviewRenderer(settings.renderer);

  previewRenderer?.render(previewState);

  if (previewStateLabel) {
    previewStateLabel.textContent = getVisualizerStateLabel(previewState);
  }

  for (const button of previewStateButtons) {
    button.classList.toggle(
      "is-active",
      button.dataset.previewState === previewState,
    );
  }
}

function render(settings: VisualizerSettings): void {
  if (enabledToggle) {
    enabledToggle.checked = settings.enabled;
  }

  if (iconOnlyToggle) {
    iconOnlyToggle.checked = settings.iconOnly;
  }

  if (sizeRange) {
    sizeRange.value = String(settings.size);
  }

  if (sizeValue) {
    sizeValue.textContent = String(settings.size);
  }

  for (const button of rendererButtons) {
    button.classList.toggle(
      "is-active",
      button.dataset.renderer === settings.renderer,
    );
  }

  for (const button of positionButtons) {
    button.classList.toggle(
      "is-active",
      button.dataset.position === settings.position,
    );
  }

  renderPreview(settings);
}

function updateSettings(patch: Partial<VisualizerSettings>): void {
  if (!currentSettings) {
    return;
  }

  const next: VisualizerSettings = {
    ...currentSettings,
    ...patch,
  };

  currentSettings = next;

  render(next);

  saveQueue = saveQueue
    .then(async () => {
      await saveVisualizerSettings(next);
    })
    .catch((error: unknown) => {
      console.error("[AI Visualizer][Popup] Failed to save settings", error);
    });
}

enabledToggle?.addEventListener("change", () => {
  updateSettings({
    enabled: enabledToggle.checked,
  });
});

iconOnlyToggle?.addEventListener("change", () => {
  updateSettings({
    iconOnly: iconOnlyToggle.checked,
  });
});

for (const button of rendererButtons) {
  button.addEventListener("click", () => {
    const renderer = button.dataset.renderer as
      | VisualizerRendererType
      | undefined;

    if (!renderer) {
      return;
    }

    updateSettings({
      renderer,
    });
  });
}

sizeRange?.addEventListener("input", () => {
  const size = Number(sizeRange.value) as VisualizerSize;

  updateSettings({
    size,
  });
});

for (const button of positionButtons) {
  button.addEventListener("click", () => {
    const position = button.dataset.position as VisualizerPosition | undefined;

    if (!position) {
      return;
    }

    updateSettings({
      position,
    });
  });
}

for (const button of previewStateButtons) {
  button.addEventListener("click", () => {
    const state = button.dataset.previewState;

    if (!isAIState(state)) {
      return;
    }

    previewState = state;

    previewRenderer?.render(previewState);

    if (currentSettings) {
      renderPreview(currentSettings);
    }
  });
}

void getVisualizerSettings()
  .then((settings) => {
    currentSettings = settings;

    render(settings);
  })
  .catch((error: unknown) => {
    console.error("[AI Visualizer][Popup] Failed to load settings", error);
  });
