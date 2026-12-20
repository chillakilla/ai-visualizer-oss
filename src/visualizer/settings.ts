import {
  DEFAULT_VISUALIZER_RENDERER,
  type VisualizerRendererType,
} from "./renderer";

export type VisualizerSize = 1 | 2 | 3 | 4 | 5 | 6;

export type VisualizerPosition = "top-right" | "middle-right" | "bottom-right";

export interface VisualizerSettings {
  enabled: boolean;
  iconOnly: boolean;
  size: VisualizerSize;
  position: VisualizerPosition;
  renderer: VisualizerRendererType;
}

export const DEFAULT_VISUALIZER_SETTINGS: VisualizerSettings = {
  enabled: true,
  iconOnly: false,
  size: 3,
  position: "bottom-right",
  renderer: DEFAULT_VISUALIZER_RENDERER,
};

export const VISUALIZER_SETTINGS_KEY = "aiVisualizerSettings";

const VALID_SIZES: readonly VisualizerSize[] = [1, 2, 3, 4, 5, 6];

const VALID_POSITIONS: readonly VisualizerPosition[] = [
  "top-right",
  "middle-right",
  "bottom-right",
];

const VALID_RENDERERS: readonly VisualizerRendererType[] = [
  "orb",
  "minimal",
  "heartbeat",
  "core",
  "reactor",
];

const LEGACY_RENDERER_MIGRATIONS: Readonly<Record<string, VisualizerRendererType>> = {
  neural: "core",
};

function isVisualizerSize(value: unknown): value is VisualizerSize {
  return (
    typeof value === "number" && VALID_SIZES.includes(value as VisualizerSize)
  );
}

function isVisualizerPosition(value: unknown): value is VisualizerPosition {
  return (
    typeof value === "string" &&
    VALID_POSITIONS.includes(value as VisualizerPosition)
  );
}

function isVisualizerRendererType(
  value: unknown,
): value is VisualizerRendererType {
  return (
    typeof value === "string" &&
    VALID_RENDERERS.includes(value as VisualizerRendererType)
  );
}

function normalizeVisualizerRenderer(value: unknown): VisualizerRendererType {
  if (typeof value === "string") {
    const migrated = LEGACY_RENDERER_MIGRATIONS[value];

    if (migrated) {
      return migrated;
    }
  }

  return isVisualizerRendererType(value)
    ? value
    : DEFAULT_VISUALIZER_SETTINGS.renderer;
}

function isStoredSettings(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function usesLegacyRenderer(value: unknown): boolean {
  return (
    isStoredSettings(value) &&
    value.renderer === "neural"
  );
}

export function sanitizeVisualizerSettings(value: unknown): VisualizerSettings {
  if (!isStoredSettings(value)) {
    return {
      ...DEFAULT_VISUALIZER_SETTINGS,
    };
  }

  const candidate = value as Partial<VisualizerSettings>;

  return {
    enabled:
      typeof candidate.enabled === "boolean"
        ? candidate.enabled
        : DEFAULT_VISUALIZER_SETTINGS.enabled,

    iconOnly:
      typeof candidate.iconOnly === "boolean"
        ? candidate.iconOnly
        : DEFAULT_VISUALIZER_SETTINGS.iconOnly,

    size: isVisualizerSize(candidate.size)
      ? candidate.size
      : DEFAULT_VISUALIZER_SETTINGS.size,

    position: isVisualizerPosition(candidate.position)
      ? candidate.position
      : DEFAULT_VISUALIZER_SETTINGS.position,

    renderer: normalizeVisualizerRenderer(candidate.renderer),
  };
}

export async function getVisualizerSettings(): Promise<VisualizerSettings> {
  const localResult = await chrome.storage.local.get(VISUALIZER_SETTINGS_KEY);
  const localStored = localResult[VISUALIZER_SETTINGS_KEY];

  if (isStoredSettings(localStored)) {
    const settings = sanitizeVisualizerSettings(localStored);

    if (usesLegacyRenderer(localStored)) {
      await chrome.storage.local.set({
        [VISUALIZER_SETTINGS_KEY]: settings,
      });
    }

    return settings;
  }

  const syncResult = await chrome.storage.sync.get(VISUALIZER_SETTINGS_KEY);
  const syncStored = syncResult[VISUALIZER_SETTINGS_KEY];

  if (!isStoredSettings(syncStored)) {
    return {
      ...DEFAULT_VISUALIZER_SETTINGS,
    };
  }

  const settings = sanitizeVisualizerSettings(syncStored);

  // 기존 사용자의 설정을 한 번만 로컬 저장소로 옮긴 뒤 동기화 사본을 제거합니다.
  await chrome.storage.local.set({
    [VISUALIZER_SETTINGS_KEY]: settings,
  });
  await chrome.storage.sync.remove(VISUALIZER_SETTINGS_KEY);

  return settings;
}

export async function saveVisualizerSettings(
  patch: Partial<VisualizerSettings>,
): Promise<VisualizerSettings> {
  const current = await getVisualizerSettings();

  const next = sanitizeVisualizerSettings({
    ...current,
    ...patch,
  });

  await chrome.storage.local.set({
    [VISUALIZER_SETTINGS_KEY]: next,
  });

  return next;
}

export function watchVisualizerSettings(
  listener: (settings: VisualizerSettings) => void,
): () => void {
  function handleChange(
    changes: {
      [key: string]: chrome.storage.StorageChange;
    },
    areaName: string,
  ): void {
    if (areaName !== "local") {
      return;
    }

    const change = changes[VISUALIZER_SETTINGS_KEY];

    if (!change) {
      return;
    }

    listener(sanitizeVisualizerSettings(change.newValue));
  }

  chrome.storage.onChanged.addListener(handleChange);

  return () => {
    chrome.storage.onChanged.removeListener(handleChange);
  };
}
