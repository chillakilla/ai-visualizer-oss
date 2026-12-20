export const HEARTBEAT_STYLES = `
  :host {
    all: initial;
  }

  .visualizer {
    --state-color: #60a5fa;
    --state-glow: rgba(96, 165, 250, 0.3);
    --state-glow-strong: rgba(96, 165, 250, 0.62);

    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    gap: 5px;

    min-width: 72px;

    padding: 8px 9px;

    box-sizing: border-box;

    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 12px;

    background: rgba(18, 18, 22, 0.65);
    backdrop-filter: blur(12px);

    box-shadow:
      0 5px 22px rgba(0, 0, 0, 0.3);

    font-family:
      ui-monospace,
      SFMono-Regular,
      Menlo,
      Monaco,
      Consolas,
      "Malgun Gothic",
      monospace;

    color: var(--state-color);

    transition:
      color 220ms ease,
      border-color 220ms ease,
      box-shadow 220ms ease;
  }

  /*
   * State colors
   */

  .visualizer[data-state="IDLE"] {
    --state-color: #60a5fa;
    --state-glow: rgba(96, 165, 250, 0.3);
    --state-glow-strong: rgba(96, 165, 250, 0.62);

    border-color: rgba(96, 165, 250, 0.22);
  }

  .visualizer[data-state="THINKING"] {
    --state-color: #e8c85c;
    --state-glow: rgba(232, 200, 92, 0.34);
    --state-glow-strong: rgba(232, 200, 92, 0.68);

    border-color: rgba(232, 200, 92, 0.27);
  }

  .visualizer[data-state="ANSWERING"] {
    --state-color: #c4a7ff;
    --state-glow: rgba(196, 167, 255, 0.35);
    --state-glow-strong: rgba(196, 167, 255, 0.7);

    border-color: rgba(196, 167, 255, 0.28);
  }

  .visualizer[data-state="COMPLETE"] {
    --state-color: #34d399;
    --state-glow: rgba(52, 211, 153, 0.36);
    --state-glow-strong: rgba(52, 211, 153, 0.72);

    border-color: rgba(52, 211, 153, 0.3);
  }

  /*
   * Heartbeat
   */

  .heartbeat-shell {
    position: relative;

    width: 58px;
    height: 28px;

    flex: 0 0 auto;

    overflow: hidden;
  }

  .heartbeat-svg {
    display: block;

    width: 100%;
    height: 100%;

    overflow: visible;
  }

  .heartbeat-track,
  .heartbeat-pulse {
    fill: none;

    stroke-linecap: round;
    stroke-linejoin: round;

    vector-effect: non-scaling-stroke;
  }

  .heartbeat-track {
    stroke: var(--state-color);
    stroke-width: 1.35;

    opacity: 0.16;

    transition:
      stroke 220ms ease,
      opacity 220ms ease;
  }

  .heartbeat-pulse {
    stroke: var(--state-color);
    stroke-width: 2;

    stroke-dasharray: 42 180;
    stroke-dashoffset: 180;

    opacity: 0.9;

    filter:
      drop-shadow(0 0 2px var(--state-glow))
      drop-shadow(0 0 4px var(--state-glow));

    transition:
      stroke 220ms ease,
      filter 220ms ease;

    transform-box: fill-box;
    transform-origin: center;
  }

  /*
   * Label
   */

  .label {
    margin-top: 2px;

    width: 58px;

    overflow: hidden;

    color: var(--state-color);

    font-size: 7px;
    font-weight: 700;
    line-height: 1.4;

    letter-spacing: 0.08em;

    text-align: center;
    text-overflow: ellipsis;
    text-transform: uppercase;
    white-space: nowrap;

    transition: color 220ms ease;
  }

  /*
   * IDLE
   */

  .visualizer[data-state="IDLE"] .heartbeat-pulse {
    animation:
      heartbeat-ready 2.8s ease-in-out infinite;
  }

  /*
   * THINKING
   */

  .visualizer[data-state="THINKING"] .heartbeat-track {
    opacity: 0.22;
  }

  .visualizer[data-state="THINKING"] .heartbeat-pulse {
    stroke-width: 2.15;

    animation:
      heartbeat-thinking 1.05s ease-in-out infinite;
  }

  /*
   * ANSWERING
   */

  .visualizer[data-state="ANSWERING"] .heartbeat-track {
    opacity: 0.24;
  }

  .visualizer[data-state="ANSWERING"] .heartbeat-pulse {
    stroke-width: 2.25;

    animation:
      heartbeat-answering 0.72s linear infinite;
  }

  /*
   * COMPLETE
   */

  .visualizer[data-state="COMPLETE"] .heartbeat-track {
    opacity: 0.3;
  }

  .visualizer[data-state="COMPLETE"] .heartbeat-pulse {
    stroke-dasharray: 220 0;
    stroke-dashoffset: 0;

    animation:
      heartbeat-complete 0.9s ease-in-out both;
  }

  /*
   * Icon only
   */

  :host([data-icon-only="true"]) .visualizer {
    gap: 0;

    min-width: 0;

    padding: 0;

    border-color: transparent;

    background: transparent;
    backdrop-filter: none;

    box-shadow: none;
  }

  :host([data-icon-only="true"]) .label {
    display: none;
  }

  :host([data-icon-only="true"]) .heartbeat-shell {
    width: 68px;
    height: 32px;
  }

  /*
   * Animations
   */

  @keyframes heartbeat-ready {
    0% {
      stroke-dashoffset: 180;
      opacity: 0.32;
      transform: scaleY(0.82);
    }

    25% {
      opacity: 0.92;
    }

    55% {
      transform: scaleY(1);
    }

    100% {
      stroke-dashoffset: -42;
      opacity: 0.32;
      transform: scaleY(0.82);
    }
  }

  @keyframes heartbeat-thinking {
    0% {
      stroke-dashoffset: 180;
      opacity: 0.48;
      transform: scaleY(0.78);
    }

    38% {
      opacity: 1;
      transform: scaleY(1.18);
    }

    68% {
      transform: scaleY(0.92);
    }

    100% {
      stroke-dashoffset: -42;
      opacity: 0.5;
      transform: scaleY(0.78);
    }
  }

  @keyframes heartbeat-answering {
    0% {
      stroke-dashoffset: 180;
      opacity: 0.6;
      transform: scaleY(0.88);
    }

    45% {
      opacity: 1;
      transform: scaleY(1.12);
    }

    100% {
      stroke-dashoffset: -42;
      opacity: 0.6;
      transform: scaleY(0.88);
    }
  }

  @keyframes heartbeat-complete {
    0% {
      opacity: 0.62;
      transform: scaleY(0.82);
    }

    32% {
      opacity: 1;
      transform: scaleY(1.38);

      filter:
        drop-shadow(0 0 4px var(--state-glow-strong))
        drop-shadow(0 0 9px var(--state-glow-strong));
    }

    65% {
      opacity: 0.88;
      transform: scaleY(1.05);

      filter:
        drop-shadow(0 0 3px var(--state-glow))
        drop-shadow(0 0 6px var(--state-glow));
    }

    100% {
      opacity: 0.5;
      transform: scaleY(0.82);

      filter:
        drop-shadow(0 0 2px var(--state-glow));
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .visualizer[data-state="IDLE"] .heartbeat-pulse {
      animation-duration: 4.2s;
    }

    .visualizer[data-state="THINKING"] .heartbeat-pulse {
      animation-duration: 1.55s;
    }

    .visualizer[data-state="ANSWERING"] .heartbeat-pulse {
      animation-duration: 1.05s;
    }

    .visualizer[data-state="COMPLETE"] .heartbeat-pulse {
      animation-duration: 0.9s;
    }
  }
`;
