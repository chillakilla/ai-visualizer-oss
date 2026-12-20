export const REACTOR_STYLES = `
  :host {
    all: initial;
  }

  .visualizer {
    --state-color: #60a5fa;
    --state-glow: rgba(96, 165, 250, 0.38);
    --state-glow-strong: rgba(96, 165, 250, 0.82);

    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    gap: 5px;

    min-width: 58px;

    padding: 8px 9px;

    box-sizing: border-box;

    border: 1px solid rgba(255, 255, 255, 0.18);
    border-radius: 12px;

    background: rgba(18, 18, 22, 0.65);
    backdrop-filter: blur(12px);

    box-shadow:
      0 5px 22px rgba(0, 0, 0, 0.34);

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
      color 300ms ease,
      border-color 300ms ease,
      box-shadow 300ms ease;
  }

  /*
   * State colors
   */

  .visualizer[data-state="IDLE"] {
    --state-color: #60a5fa;
    --state-glow: rgba(96, 165, 250, 0.36);
    --state-glow-strong: rgba(96, 165, 250, 0.82);

    border-color: rgba(96, 165, 250, 0.22);
  }

  .visualizer[data-state="THINKING"] {
    --state-color: #e8c85c;
    --state-glow: rgba(232, 200, 92, 0.44);
    --state-glow-strong: rgba(232, 200, 92, 0.92);

    border-color: rgba(232, 200, 92, 0.28);
  }

  .visualizer[data-state="ANSWERING"] {
    --state-color: #c4a7ff;
    --state-glow: rgba(196, 167, 255, 0.46);
    --state-glow-strong: rgba(196, 167, 255, 0.94);

    border-color: rgba(196, 167, 255, 0.3);
  }

  .visualizer[data-state="COMPLETE"] {
    --state-color: #34d399;
    --state-glow: rgba(52, 211, 153, 0.52);
    --state-glow-strong: rgba(52, 211, 153, 0.98);

    border-color: rgba(52, 211, 153, 0.32);
  }

  /*
   * Reactor shell
   */

  .reactor-shell {
    position: relative;

    width: 40px;
    height: 40px;

    flex: 0 0 auto;

    overflow: visible;

    transform: translateZ(0);
  }

  /*
   * Ambient glow
   */

  .reactor-bloom {
    position: absolute;

    left: 50%;
    top: 50%;

    width: 21px;
    height: 21px;

    margin-left: -10.5px;
    margin-top: -10.5px;

    border-radius: 50%;

    background: var(--state-color);

    filter: blur(9px);

    opacity: 0.28;

    pointer-events: none;

    z-index: 0;

    transition:
      background 300ms ease,
      opacity 300ms ease;
  }

  /*
   * Orbit system
   */

  .reactor-rings {
    position: absolute;

    inset: 0;

    z-index: 1;

    transform-origin: 50% 50%;

    will-change: transform;
  }

  .reactor-ring {
    position: absolute;

    left: 50%;
    top: 50%;

    width: 36px;
    height: 13px;

    box-sizing: border-box;

    border: 1.35px solid var(--state-color);
    border-radius: 50%;

    box-shadow:
      0 0 3px var(--state-glow);

    transform-origin: 50% 50%;

    transition:
      border-color 300ms ease,
      box-shadow 300ms ease,
      opacity 300ms ease;
  }

  .ring-a {
    transform:
      translate(-50%, -50%)
      rotate(0deg);

    opacity: 0.88;
  }

  .ring-b {
    transform:
      translate(-50%, -50%)
      rotate(60deg);

    opacity: 0.7;
  }

  .ring-c {
    transform:
      translate(-50%, -50%)
      rotate(120deg);

    opacity: 0.78;
  }

  /*
   * Core
   */

  .reactor-core {
    position: absolute;

    left: 50%;
    top: 50%;

    width: 9px;
    height: 9px;

    margin-left: -4.5px;
    margin-top: -4.5px;

    border-radius: 50%;

    background: var(--state-color);

    box-shadow:
      0 0 5px var(--state-glow-strong),
      0 0 10px var(--state-glow);

    z-index: 3;

    will-change:
      transform,
      box-shadow,
      opacity;

    transition:
      background 300ms ease,
      box-shadow 300ms ease;
  }

  /*
   * COMPLETE wave
   */

  .reactor-complete-wave {
    position: absolute;

    left: 50%;
    top: 50%;

    width: 22px;
    height: 22px;

    margin-left: -11px;
    margin-top: -11px;

    border: 1.5px solid var(--state-color);
    border-radius: 50%;

    box-shadow:
      0 0 7px var(--state-glow-strong);

    opacity: 0;

    pointer-events: none;

    z-index: 0;
  }

  /*
   * IDLE
   */

  .visualizer[data-state="IDLE"] .reactor-core {
    animation:
      reactor-core-idle
      3.2s
      ease-in-out
      infinite;
  }

  .visualizer[data-state="IDLE"] .reactor-bloom {
    animation:
      reactor-bloom-idle
      3.2s
      ease-in-out
      infinite;
  }

  /*
   * THINKING
   */

  .visualizer[data-state="THINKING"] .reactor-core {
    animation:
      reactor-core-thinking
      1s
      ease-in-out
      infinite;
  }

  .visualizer[data-state="THINKING"] .reactor-bloom {
    animation:
      reactor-bloom-thinking
      1s
      ease-in-out
      infinite;
  }

  /*
   * ANSWERING
   */

  .visualizer[data-state="ANSWERING"] .reactor-core {
    animation:
      reactor-core-answering
      1.8s
      ease-in-out
      infinite;
  }

  .visualizer[data-state="ANSWERING"] .reactor-bloom {
    opacity: 0.38;
  }

  /*
   * COMPLETE
   */

  .visualizer[data-state="COMPLETE"] .reactor-shell {
    animation:
      reactor-complete-pop
      520ms
      cubic-bezier(0.2, 0.8, 0.25, 1)
      1;
  }

  .visualizer[data-state="COMPLETE"] .reactor-core {
    animation:
      reactor-complete-core
      520ms
      ease-out
      1;
  }

  .visualizer[data-state="COMPLETE"] .reactor-bloom {
    animation:
      reactor-complete-bloom
      520ms
      ease-out
      1;
  }

  .visualizer[data-state="COMPLETE"] .reactor-complete-wave {
    animation:
      reactor-complete-wave
      520ms
      ease-out
      1;
  }

  .visualizer[data-state="COMPLETE"] .reactor-ring {
    animation:
      reactor-complete-ring
      520ms
      ease-out
      1;
  }

  /*
   * Animations
   */

  @keyframes reactor-core-idle {
    0%,
    100% {
      transform: scale(0.88);

      opacity: 0.82;

      box-shadow:
        0 0 4px var(--state-glow-strong),
        0 0 8px var(--state-glow);
    }

    50% {
      transform: scale(1.08);

      opacity: 1;

      box-shadow:
        0 0 6px var(--state-glow-strong),
        0 0 12px var(--state-glow);
    }
  }

  @keyframes reactor-bloom-idle {
    0%,
    100% {
      transform: scale(0.8);
      opacity: 0.14;
    }

    50% {
      transform: scale(1.08);
      opacity: 0.32;
    }
  }

  @keyframes reactor-core-thinking {
    0%,
    100% {
      transform: scale(0.76);

      box-shadow:
        0 0 4px var(--state-glow-strong),
        0 0 8px var(--state-glow);
    }

    50% {
      transform: scale(1.3);

      box-shadow:
        0 0 9px var(--state-glow-strong),
        0 0 18px var(--state-glow);
    }
  }

  @keyframes reactor-bloom-thinking {
    0%,
    100% {
      transform: scale(0.72);
      opacity: 0.18;
    }

    50% {
      transform: scale(1.32);
      opacity: 0.58;
    }
  }

  @keyframes reactor-core-answering {
    0%,
    100% {
      transform: scale(0.96);
    }

    50% {
      transform: scale(1.05);
    }
  }

  @keyframes reactor-complete-pop {
    0% {
      transform: scale(1);
      filter: brightness(1);
    }

    42% {
      transform: scale(1.25);
      filter: brightness(1.65);
    }

    100% {
      transform: scale(1);
      filter: brightness(1);
    }
  }

  @keyframes reactor-complete-core {
    0% {
      transform: scale(1);

      box-shadow:
        0 0 5px var(--state-glow-strong),
        0 0 10px var(--state-glow);
    }

    42% {
      transform: scale(1.5);

      box-shadow:
        0 0 12px var(--state-glow-strong),
        0 0 22px var(--state-glow);
    }

    100% {
      transform: scale(1);

      box-shadow:
        0 0 5px var(--state-glow-strong),
        0 0 10px var(--state-glow);
    }
  }

  @keyframes reactor-complete-bloom {
    0% {
      transform: scale(0.8);
      opacity: 0.28;
    }

    42% {
      transform: scale(1.7);
      opacity: 0.88;
    }

    100% {
      transform: scale(1);
      opacity: 0.3;
    }
  }

  @keyframes reactor-complete-wave {
    0% {
      transform: scale(0.4);
      opacity: 0;
    }

    20% {
      opacity: 0.9;
    }

    100% {
      transform: scale(2);
      opacity: 0;
    }
  }

  @keyframes reactor-complete-ring {
    0% {
      box-shadow:
        0 0 3px var(--state-glow);
    }

    42% {
      box-shadow:
        0 0 8px var(--state-glow-strong),
        0 0 13px var(--state-glow);
    }

    100% {
      box-shadow:
        0 0 3px var(--state-glow);
    }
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

    transition:
      color 300ms ease,
      opacity 180ms ease;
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

  :host([data-icon-only="true"]) .reactor-shell {
    width: 44px;
    height: 44px;
  }

  :host([data-icon-only="true"]) .reactor-ring {
    width: 40px;
    height: 14px;
  }

  :host([data-icon-only="true"]) .reactor-core {
    width: 10px;
    height: 10px;

    margin-left: -5px;
    margin-top: -5px;
  }

  :host([data-icon-only="true"]) .reactor-bloom {
    width: 24px;
    height: 24px;

    margin-left: -12px;
    margin-top: -12px;
  }
`;
