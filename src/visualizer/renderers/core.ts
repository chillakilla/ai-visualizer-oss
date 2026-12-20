import { animate, svg } from "animejs";

import { getVisualizerStateLabel } from "../state-meta";
import { CORE_STYLES } from "./core-styles";

import type { AIState } from "../../core/types";
import type { VisualizerRenderer } from "../renderer";

type FlowState = "THINKING" | "ANSWERING";
type Drawable = ReturnType<typeof svg.createDrawable>[number];
type AnimeAnimation = ReturnType<typeof animate>;

type FlowSegment = {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

type CircuitPoint = {
  x: number;
  y: number;
};

type CircuitRoute = {
  id: string;
  points: CircuitPoint[];
};

/*
 * Faster, denser choreography than the first full-network pass.
 * The currently moving segment stays bright while completed segments
 * quickly fall back to a dim trail, so the eye follows the signal head.
 */
const SEGMENT_MS = 360;
const SEGMENT_GAP_MS = 20;
const ROUTE_STAGGER_MS = 75;
const HEAD_HOLD_MS = 80;
const TRAIL_DIM_MS = 140;
const TRAIL_OPACITY = 0.34;
const WAVE_HOLD_MS = 80;
const WAVE_FADE_MS = 150;
const CYCLE_GAP_MS = 110;

/*
 * A compact processor: three traces per side feed a square computation core.
 * Slightly bent corner traces keep the silhouette technical without becoming
 * too dense at the visualizer's smallest size.
 */
const CIRCUIT_ROUTES: CircuitRoute[] = [
  { id: "top-left", points: [{ x: 18, y: 8 }, { x: 18, y: 23 }, { x: 37, y: 37 }] },
  { id: "top-center", points: [{ x: 50, y: 6 }, { x: 50, y: 37 }] },
  { id: "top-right", points: [{ x: 82, y: 8 }, { x: 82, y: 23 }, { x: 63, y: 37 }] },
  { id: "right-top", points: [{ x: 93, y: 30 }, { x: 80, y: 30 }, { x: 69, y: 43 }] },
  { id: "right-center", points: [{ x: 95, y: 56 }, { x: 69, y: 56 }] },
  { id: "right-bottom", points: [{ x: 93, y: 82 }, { x: 80, y: 82 }, { x: 69, y: 69 }] },
  { id: "bottom-right", points: [{ x: 82, y: 104 }, { x: 82, y: 89 }, { x: 63, y: 75 }] },
  { id: "bottom-center", points: [{ x: 50, y: 106 }, { x: 50, y: 75 }] },
  { id: "bottom-left", points: [{ x: 18, y: 104 }, { x: 18, y: 89 }, { x: 37, y: 75 }] },
  { id: "left-bottom", points: [{ x: 7, y: 82 }, { x: 20, y: 82 }, { x: 31, y: 69 }] },
  { id: "left-center", points: [{ x: 5, y: 56 }, { x: 31, y: 56 }] },
  { id: "left-top", points: [{ x: 7, y: 30 }, { x: 20, y: 30 }, { x: 31, y: 43 }] },
];

function createFlowRoutes(
  direction: "in" | "out",
): FlowSegment[][] {
  return CIRCUIT_ROUTES.map((route) => {
    const points = direction === "in" ? route.points : [...route.points].reverse();

    return points.slice(0, -1).map((point, index) => {
      const next = points[index + 1];

      return {
        id: `${direction}-${route.id}-${index}`,
        x1: point.x,
        y1: point.y,
        x2: next.x,
        y2: next.y,
      };
    });
  });
}

const THINKING_ROUTES = createFlowRoutes("in");
const ANSWERING_ROUTES = createFlowRoutes("out");

const ALL_FLOW_SEGMENTS = [
  ...THINKING_ROUTES.flat(),
  ...ANSWERING_ROUTES.flat(),
];

function renderFlowSegments(): string {
  return ALL_FLOW_SEGMENTS.map(
    ({ id, x1, y1, x2, y2 }) => `
      <line
        id="${id}"
        class="flow-edge"
        x1="${x1}"
        y1="${y1}"
        x2="${x2}"
        y2="${y2}"
      />`,
  ).join("");
}

function renderCircuitTraces(): string {
  return CIRCUIT_ROUTES.map(
    ({ id, points }) => `
      <polyline
        class="edge"
        data-route="${id}"
        points="${points.map(({ x, y }) => `${x},${y}`).join(" ")}"
      />`,
  ).join("");
}

function renderCircuitNodes(): string {
  return CIRCUIT_ROUTES.map(({ id, points }, index) => {
    const endpoint = points[0];

    return `
      <circle
        class="node node-terminal"
        data-route="${id}"
        cx="${endpoint.x}"
        cy="${endpoint.y}"
        r="3.2"
        style="--node-delay: -${(index * 0.31).toFixed(2)}s"
      />`;
  }).join("");
}

export function createCoreRenderer(root: ShadowRoot): VisualizerRenderer {
  root.innerHTML = `
    <style>
      ${CORE_STYLES}
    </style>

    <div
      class="visualizer"
      role="status"
      aria-live="polite"
    >
      <div class="network" aria-hidden="true">
        <svg
          class="network-svg"
          viewBox="0 0 100 112"
          preserveAspectRatio="xMidYMid meet"
        >
          <!-- Processor traces -->
          <g class="edges">
            ${renderCircuitTraces()}
          </g>

          <!-- Anime.js signal overlays -->
          <g class="flow-edges">
            ${renderFlowSegments()}
          </g>

          <!-- Processor package -->
          <g class="processor">
            <rect class="core-shell" x="31" y="37" width="38" height="38" rx="2" />
            <rect class="core-inner" x="36.5" y="42.5" width="27" height="27" rx="1" />
            <rect class="core-die" x="44" y="50" width="12" height="12" rx="1.5" />
            <path class="core-mark" d="M 39.5 47 L 39.5 45.5 L 41 45.5" />
          </g>

          <!-- Circuit terminals -->
          <g class="nodes">
            ${renderCircuitNodes()}
          </g>
        </svg>
      </div>

      <div class="label"></div>
    </div>
  `;

  const visualizer = root.querySelector<HTMLElement>(".visualizer");
  const label = root.querySelector<HTMLElement>(".label");

  let destroyed = false;
  let currentState: AIState | null = null;

  const drawables = new Map<string, Drawable>();
  const flowLines = new Map<string, SVGLineElement>();

  root.querySelectorAll<SVGLineElement>(".flow-edge").forEach((line) => {
    if (!line.id) {
      return;
    }

    const [drawable] = svg.createDrawable(line);

    drawable.draw = "0 0";

    drawables.set(line.id, drawable);
    flowLines.set(line.id, line);
  });

  const activeAnimationResolvers = new Map<
    AnimeAnimation,
    (completed: boolean) => void
  >();
  const retainedAnimations = new Set<AnimeAnimation>();

  let flowRunId = 0;

  function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => {
      window.setTimeout(resolve, ms);
    });
  }

  function resetFlow(): void {
    for (const [animation, settle] of activeAnimationResolvers) {
      settle(false);
      animation.revert();
    }

    activeAnimationResolvers.clear();

    for (const animation of retainedAnimations) {
      animation.revert();
    }

    retainedAnimations.clear();

    for (const line of flowLines.values()) {
      line.style.removeProperty("opacity");
    }

    for (const drawable of drawables.values()) {
      drawable.draw = "0 0";
    }
  }

  function isRunActive(state: FlowState, runId: number): boolean {
    return (
      !destroyed && flowRunId === runId && visualizer?.dataset.state === state
    );
  }

  function stopFlow(): void {
    flowRunId += 1;
    resetFlow();
  }

  function drawSegment(
    id: string,
    state: FlowState,
    runId: number,
  ): Promise<boolean> {
    const drawable = drawables.get(id);

    if (!drawable || !isRunActive(state, runId)) {
      return Promise.resolve(false);
    }

    drawable.draw = "0 0";

    return new Promise<boolean>((resolve) => {
      let settled = false;

      const settle = (completed: boolean) => {
        if (settled) {
          return;
        }

        settled = true;
        activeAnimationResolvers.delete(animation);
        resolve(completed);
      };

      const animation = animate(drawable, {
        draw: ["0 0", "0 1"],
        duration: SEGMENT_MS,
        ease: "linear",

        onComplete: () => {
          activeAnimationResolvers.delete(animation);
          retainedAnimations.add(animation);
          settle(isRunActive(state, runId));
        },
      });

      activeAnimationResolvers.set(animation, settle);
    });
  }

  function animateLineOpacity(
    id: string,
    opacity: number,
    duration: number,
    state: FlowState,
    runId: number,
  ): Promise<boolean> {
    const line = flowLines.get(id);

    if (!line || !isRunActive(state, runId)) {
      return Promise.resolve(false);
    }

    return new Promise<boolean>((resolve) => {
      let settled = false;

      const settle = (completed: boolean) => {
        if (settled) {
          return;
        }

        settled = true;
        activeAnimationResolvers.delete(animation);
        resolve(completed);
      };

      const animation = animate(line, {
        opacity,
        duration,
        ease: "linear",

        onComplete: () => {
          activeAnimationResolvers.delete(animation);
          retainedAnimations.add(animation);
          settle(isRunActive(state, runId));
        },
      });

      activeAnimationResolvers.set(animation, settle);
    });
  }

  async function drawRoute(
    route: FlowSegment[],
    delay: number,
    state: FlowState,
    runId: number,
  ): Promise<boolean> {
    if (delay > 0) {
      await sleep(delay);

      if (!isRunActive(state, runId)) {
        return false;
      }
    }

    for (let i = 0; i < route.length; i += 1) {
      const segment = route[i];
      const completed = await drawSegment(segment.id, state, runId);

      if (!completed) {
        return false;
      }

      const isLast = i === route.length - 1;

      if (!isLast) {
        /*
         * As soon as the signal reaches the relay, the completed edge becomes
         * a dim trail while the next edge takes over as the bright signal head.
         */
        void animateLineOpacity(
          segment.id,
          TRAIL_OPACITY,
          TRAIL_DIM_MS,
          state,
          runId,
        );

        await sleep(SEGMENT_GAP_MS);

        if (!isRunActive(state, runId)) {
          return false;
        }
      }
    }

    /*
     * Let the arrival flash read for a moment, then demote the endpoint too.
     * This prevents the whole network from turning into one static bright star.
     */
    await sleep(HEAD_HOLD_MS);

    if (!isRunActive(state, runId)) {
      return false;
    }

    const lastSegment = route[route.length - 1];

    return animateLineOpacity(
      lastSegment.id,
      TRAIL_OPACITY,
      TRAIL_DIM_MS,
      state,
      runId,
    );
  }

  async function runWave(
    routes: FlowSegment[][],
    state: FlowState,
    runId: number,
  ): Promise<boolean> {
    resetFlow();

    const results = await Promise.all(
      routes.map((route, index) =>
        drawRoute(
          route,
          index * ROUTE_STAGGER_MS,
          state,
          runId,
        ),
      ),
    );

    if (
      results.some((completed) => !completed) ||
      !isRunActive(state, runId)
    ) {
      return false;
    }

    await sleep(WAVE_HOLD_MS);

    if (!isRunActive(state, runId)) {
      return false;
    }

    const segmentIds = routes.flat().map((segment) => segment.id);
    const fadeResults = await Promise.all(
      segmentIds.map((id) =>
        animateLineOpacity(id, 0, WAVE_FADE_MS, state, runId),
      ),
    );

    if (
      fadeResults.some((completed) => !completed) ||
      !isRunActive(state, runId)
    ) {
      return false;
    }

    resetFlow();

    return true;
  }

  async function runFlow(state: FlowState, runId: number): Promise<void> {
    const routes = state === "THINKING" ? THINKING_ROUTES : ANSWERING_ROUTES;

    while (isRunActive(state, runId)) {
      const completed = await runWave(routes, state, runId);

      if (!completed) {
        return;
      }

      await sleep(CYCLE_GAP_MS);
    }
  }

  function startFlow(state: FlowState): void {
    const runId = flowRunId;

    void runFlow(state, runId);
  }

  function render(state: AIState): void {
    if (destroyed || !visualizer || !label) {
      return;
    }

    const stateChanged = currentState !== state;
    const displayLabel = getVisualizerStateLabel(state);

    currentState = state;
    visualizer.dataset.state = state;

    visualizer.setAttribute(
      "aria-label",
      `AI state: ${displayLabel.toLowerCase()}`,
    );

    label.textContent = displayLabel;

    if (!stateChanged) {
      return;
    }

    stopFlow();

    if (state === "THINKING" || state === "ANSWERING") {
      startFlow(state);
    }
  }

  function destroy(): void {
    if (destroyed) {
      return;
    }

    destroyed = true;

    stopFlow();

    root.replaceChildren();
  }

  return {
    render,
    destroy,
  };
}
