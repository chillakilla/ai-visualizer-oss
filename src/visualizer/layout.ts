import type { VisualizerSettings } from "./settings";

const RIGHT_OFFSET = "28px";
const TOP_RIGHT_OFFSET = "68px";

const SIZE_SCALE = {
  1: 1.2,
  2: 1.5,
  3: 1.8,
  4: 2.1,
  5: 2.4,
  6: 2.7,
} as const;

function resetPosition(host: HTMLElement): void {
  host.style.top = "";
  host.style.right = "";
  host.style.bottom = "";
  host.style.left = "";
  host.style.transform = "";
  host.style.transformOrigin = "";
}

export function applyVisualizerLayout(
  host: HTMLElement,
  settings: VisualizerSettings,
): void {
  host.style.display = settings.enabled ? "block" : "none";

  host.dataset.iconOnly = settings.iconOnly ? "true" : "false";

  resetPosition(host);

  const scale = SIZE_SCALE[settings.size];

  switch (settings.position) {
    case "top-right":
      host.style.top = TOP_RIGHT_OFFSET;
      host.style.right = RIGHT_OFFSET;

      host.style.transformOrigin = "top right";
      host.style.transform = `scale(${scale})`;
      break;

    case "middle-right":
      host.style.top = "50%";
      host.style.right = RIGHT_OFFSET;

      host.style.transformOrigin = "right center";
      host.style.transform = `translateY(-50%) scale(${scale})`;
      break;

    case "bottom-right":
      host.style.bottom = RIGHT_OFFSET;
      host.style.right = RIGHT_OFFSET;

      host.style.transformOrigin = "bottom right";
      host.style.transform = `scale(${scale})`;
      break;
  }
}
