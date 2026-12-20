export const CORE_STYLES = `
  :host {
    all: initial;
  }

  .visualizer {
    --state-color: #60a5fa;
    --state-soft: rgba(96, 165, 250, 0.28);
    --state-glow: rgba(96, 165, 250, 0.76);

    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    gap: 5px;
    padding: 7px 8px;

    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 12px;

    background: rgba(18, 18, 22, 0.64);
    backdrop-filter: blur(12px);

    box-shadow:
      0 5px 20px rgba(0, 0, 0, 0.28);

    color: var(--state-color);

    font-family:
      ui-monospace,
      SFMono-Regular,
      Menlo,
      Monaco,
      Consolas,
      "Malgun Gothic",
      monospace;

    transition:
      color 200ms ease,
      border-color 200ms ease,
      background 200ms ease;
  }

  .visualizer[data-state="IDLE"] {
    --state-color: #60a5fa;
    --state-soft: rgba(96, 165, 250, 0.28);
    --state-glow: rgba(96, 165, 250, 0.76);

    border-color: rgba(96, 165, 250, 0.2);
  }

  .visualizer[data-state="THINKING"] {
    --state-color: #e8c85c;
    --state-soft: rgba(232, 200, 92, 0.34);
    --state-glow: rgba(232, 200, 92, 0.95);

    border-color: rgba(232, 200, 92, 0.24);
  }

  .visualizer[data-state="ANSWERING"] {
    --state-color: #c4a7ff;
    --state-soft: rgba(196, 167, 255, 0.34);
    --state-glow: rgba(196, 167, 255, 0.96);

    border-color: rgba(196, 167, 255, 0.24);
  }

  .visualizer[data-state="COMPLETE"] {
    --state-color: #34d399;
    --state-soft: rgba(52, 211, 153, 0.3);
    --state-glow: rgba(52, 211, 153, 0.88);

    border-color: rgba(52, 211, 153, 0.26);
  }

  /*
   * Network
   */

  .network {
    width: 68px;
    height: 76px;

    display: grid;
    place-items: center;

    transform-origin: center;
  }

  .network-svg {
    width: 100%;
    height: 100%;

    overflow: visible;
  }

  /*
   * Base edges
   */

  .edge {
    fill: none;

    stroke: rgba(255, 255, 255, 0.24);
    stroke-width: 1.75;

    stroke-linecap: round;

    stroke-linejoin: round;

    opacity: 0.62;
  }

  /*
   * Processor
   */

  .core-shell,
  .core-inner,
  .core-die,
  .core-mark {
    transform-box: fill-box;
    transform-origin: center;

    transition:
      fill 200ms ease,
      stroke 200ms ease,
      opacity 200ms ease,
      filter 200ms ease;
  }

  .core-shell {
    fill: rgba(18, 18, 22, 0.94);

    stroke: var(--state-color);
    stroke-width: 2.4;

    filter:
      drop-shadow(0 0 4px var(--state-soft));
  }

  .core-inner {
    fill: var(--state-soft);

    stroke: rgba(255, 255, 255, 0.32);
    stroke-width: 1;
  }

  .core-die {
    fill: var(--state-color);

    opacity: 0.88;

    filter:
      drop-shadow(0 0 4px var(--state-glow));
  }

  .core-mark {
    fill: none;

    stroke: rgba(255, 255, 255, 0.72);
    stroke-width: 1.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  /*
   * Circuit terminals
   */

  .node {
    fill: rgba(18, 18, 22, 0.96);

    stroke: var(--state-color);
    stroke-width: 1.9;

    transform-box: fill-box;
    transform-origin: center;

    transition:
      stroke 200ms ease,
      opacity 200ms ease,
      filter 200ms ease;
  }

  .node-terminal {
    opacity: 0.84;
  }

  /*
   * IDLE
   *
   * Keep the network quietly alive: a tiny whole-network breath,
   * staggered node pulses, and a slightly stronger hub glow.
   */

  .visualizer[data-state="IDLE"] .network {
    animation:
      core-idle-network 5.4s ease-in-out infinite;
  }

  .visualizer[data-state="IDLE"] .node {
    animation:
      core-idle-node 4.8s ease-in-out infinite;

    animation-delay:
      var(--node-delay, 0s);
  }

  .visualizer[data-state="IDLE"] .core-die {
    animation:
      core-idle-core 3.8s ease-in-out infinite;
  }

  .visualizer[data-state="IDLE"] .core-shell {
    animation:
      core-idle-shell 4.4s ease-in-out infinite;
  }

  .visualizer[data-state="IDLE"] .edge {
    animation:
      core-idle-edge 5.6s ease-in-out infinite;
  }

  @keyframes core-idle-network {
    0%,
    100% {
      transform: scale(0.995);
    }

    50% {
      transform: scale(1.005);
    }
  }

  @keyframes core-idle-node {
    0%,
    100% {
      transform: scale(0.97);
      opacity: 0.52;
    }

    50% {
      transform: scale(1.035);
      opacity: 0.78;
    }
  }

  @keyframes core-idle-core {
    0%,
    100% {
      transform: scale(0.98);
      opacity: 0.9;

      filter:
        drop-shadow(0 0 3px var(--state-soft));
    }

    50% {
      transform: scale(1.06);
      opacity: 1;

      filter:
        drop-shadow(0 0 6px var(--state-glow));
    }
  }

  @keyframes core-idle-shell {
    0%,
    100% {
      transform: scale(0.99);
      stroke-width: 2.15;
      opacity: 0.82;

      filter:
        drop-shadow(0 0 2px var(--state-soft));
    }

    50% {
      transform: scale(1.012);
      stroke-width: 2.65;
      opacity: 1;

      filter:
        drop-shadow(0 0 5px var(--state-glow));
    }
  }

  @keyframes core-idle-edge {
    0%,
    100% {
      opacity: 0.38;
    }

    50% {
      opacity: 0.52;
    }
  }

  /*
   * Anime.js flow
   *
   * POC와 같은 스타일.
   * 색상만 현재 상태색을 사용.
   */

  .flow-edge {
    fill: none;

    stroke: var(--state-color);
    stroke-width: 2.15;

    stroke-linecap: round;
    stroke-linejoin: round;

    opacity: 1;

    pointer-events: none;

    filter:
      drop-shadow(0 0 2px var(--state-color))
      drop-shadow(0 0 5px var(--state-glow))
      drop-shadow(0 0 9px var(--state-soft));
  }

  /*
   * 신호선이 확실히 보이도록
   * THINKING / ANSWERING 중에는
   * 배경 연결선을 죽입니다.
   */

  .visualizer[data-state="THINKING"] .edge,
  .visualizer[data-state="ANSWERING"] .edge {
    opacity: 0.18;
  }

  .visualizer[data-state="THINKING"] .core-die,
  .visualizer[data-state="ANSWERING"] .core-die {
    animation:
      core-active-core 1.15s ease-in-out infinite;
  }

  @keyframes core-active-core {
    0%,
    100% {
      transform: scale(0.92);
      opacity: 0.7;
    }

    50% {
      transform: scale(1.08);
      opacity: 1;

      filter:
        drop-shadow(0 0 7px var(--state-glow));
    }
  }

  /*
   * COMPLETE
   */

  .visualizer[data-state="COMPLETE"] .network {
    animation:
      core-complete-network 0.86s ease-out both;
  }

  .visualizer[data-state="COMPLETE"] .edge {
    stroke: var(--state-color);

    animation:
      core-complete-edge 0.86s ease-out both;
  }

  .visualizer[data-state="COMPLETE"] .node {
    animation:
      core-complete-node 0.86s ease-out both;
  }

  .visualizer[data-state="COMPLETE"] .processor {
    animation:
      core-complete-core 0.86s ease-out both;
  }

  @keyframes core-complete-network {
    0% {
      transform: scale(0.96);
    }

    34% {
      transform: scale(1.065);
    }

    62% {
      transform: scale(1.025);
    }

    100% {
      transform: scale(1);
    }
  }

  @keyframes core-complete-edge {
    0% {
      opacity: 0.3;
    }

    34% {
      opacity: 1;

      filter:
        drop-shadow(0 0 5px var(--state-glow));
    }

    100% {
      opacity: 0.54;
    }
  }

  @keyframes core-complete-node {
    0% {
      transform: scale(0.9);
      opacity: 0.58;
    }

    34% {
      transform: scale(1.22);
      opacity: 1;

      filter:
        drop-shadow(0 0 7px var(--state-glow));
    }

    62% {
      transform: scale(1.06);
      opacity: 0.94;
    }

    100% {
      transform: scale(1);
      opacity: 0.82;
    }
  }

  @keyframes core-complete-core {
    0% {
      opacity: 0.68;
      filter: none;
    }

    34% {
      opacity: 1;

      filter:
        drop-shadow(0 0 8px var(--state-glow));
    }

    100% {
      opacity: 1;

      filter:
        drop-shadow(0 0 3px var(--state-soft));
    }
  }

  /*
   * Label
   */

  .label {
    margin-top: 2px;

    max-width: 72px;

    overflow: hidden;

    color: var(--state-color);

    font-size: 7px;
    font-weight: 700;
    line-height: 1.4;

    letter-spacing: 0.08em;

    text-overflow: ellipsis;
    text-transform: uppercase;
    white-space: nowrap;
  }

  /*
   * Icon only
   */

  :host([data-icon-only="true"]) .visualizer {
    padding: 0;

    border-color: transparent;

    background: transparent;
    backdrop-filter: none;

    box-shadow: none;
  }

  :host([data-icon-only="true"]) .label {
    display: none;
  }
`;
