import { INITIAL_AI_STATE, isAIState } from "../core/state";

import { applyVisualizerLayout } from "./layout";

import { createVisualizerRenderer } from "./renderer-factory";

import {
  DEFAULT_VISUALIZER_RENDERER,
  type VisualizerRendererType,
} from "./renderer";

import {
  DEFAULT_VISUALIZER_SETTINGS,
  getVisualizerSettings,
  watchVisualizerSettings,
} from "./settings";

import type { AIState } from "../core/types";

const HOST_ID = "ai-visualizer-overlay";

const OVERLAY_STYLES = `
  :host {
    all: initial;
  }

  .renderer-host {
    display: block;
    line-height: 0;
  }
`;

function createVisualizerHost(): HTMLElement {
  const existingHost = document.getElementById(HOST_ID);

  if (existingHost) {
    existingHost.remove();
  }

  const host = document.createElement("div");

  host.id = HOST_ID;

  host.style.position = "fixed";
  host.style.zIndex = "2147483647";
  host.style.pointerEvents = "none";

  return host;
}

export function startOverlayVisualizer(): { setState: (state: AIState) => void; dispose: () => void } {
  const host = createVisualizerHost();

  applyVisualizerLayout(host, DEFAULT_VISUALIZER_SETTINGS);

  const root = host.attachShadow({
    mode: "open",
  });

  root.innerHTML = `<style>${OVERLAY_STYLES}</style>`;

  const rendererHost = document.createElement("div");
  rendererHost.className = "renderer-host";
  root.appendChild(rendererHost);
  const rendererRoot = rendererHost.attachShadow({ mode: "open" });

  rendererHost.dataset.iconOnly = DEFAULT_VISUALIZER_SETTINGS.iconOnly
    ? "true"
    : "false";

  let currentState: AIState = INITIAL_AI_STATE;

  let currentRendererType: VisualizerRendererType = DEFAULT_VISUALIZER_RENDERER;

  let renderer = createVisualizerRenderer(rendererRoot, currentRendererType);

  // ChatGPT can replace the document or remove its children during startup.
  // Reuse the host so its renderer and settings survive that replacement.
  let observedRoot: HTMLElement | null = null;
  const mountObserver = new MutationObserver(mountHost);

  function mountHost(): void {
    const documentRoot = document.documentElement;
    if (observedRoot !== documentRoot) {
      observedRoot = documentRoot;
      mountObserver.disconnect();
      mountObserver.observe(document, { childList: true });
      if (documentRoot) mountObserver.observe(documentRoot, { childList: true });
    }

    const mountedHost = document.getElementById(HOST_ID);
    if (mountedHost && mountedHost !== host) {
      mountObserver.disconnect();
      return;
    }

    if (documentRoot && host.parentNode !== documentRoot) {
      documentRoot.appendChild(host);
    }
  }

  mountObserver.observe(document, { childList: true });
  mountHost();

  renderer.render(currentState);

  function switchRenderer(nextType: VisualizerRendererType): void {
    if (nextType === currentRendererType) {
      return;
    }

    renderer.destroy();

    renderer = createVisualizerRenderer(rendererRoot, nextType);

    currentRendererType = nextType;

    renderer.render(currentState);
  }

  function applySettings(settings: typeof DEFAULT_VISUALIZER_SETTINGS): void {
    applyVisualizerLayout(host, settings);

    rendererHost.dataset.iconOnly = settings.iconOnly ? "true" : "false";

    switchRenderer(settings.renderer);
  }

  let disposed = false;

  function setState(state: AIState): void {
    if (disposed || !isAIState(state)) return;
    currentState = state;
    renderer.render(currentState);
  }

  const stopWatchingSettings = watchVisualizerSettings((settings) => {
    if (disposed) {
      return;
    }

    applySettings(settings);
  });

  void getVisualizerSettings()
    .then((settings) => {
      if (disposed) {
        return;
      }

      applySettings(settings);
    })
    .catch((error: unknown) => {
      console.warn("[AI Visualizer] Failed to load visualizer settings", error);
    });

  return { setState, dispose: () => {
    if (disposed) return;
    disposed = true;
    mountObserver.disconnect();
    stopWatchingSettings();
    renderer.destroy();
    host.remove();
  } };
}
