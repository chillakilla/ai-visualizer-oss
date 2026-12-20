export const MINIMAL_STYLES = `
  :host {
    all: initial;
  }

  .visualizer {
    --state-color: #60a5fa;
    --state-glow: rgba(96, 165, 250, 0.3);

    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    gap: 5px;

    min-width: 54px;

    padding: 8px 9px;

    box-sizing: border-box;

    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 10px;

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

  .visualizer[data-state="IDLE"] {
    --state-color: #60a5fa;
    --state-glow: rgba(96, 165, 250, 0.42);

    border-color: rgba(96, 165, 250, 0.22);
  }

  .visualizer[data-state="THINKING"] {
    --state-color: #e8c85c;
    --state-glow: rgba(232, 200, 92, 0.44);

    border-color: rgba(232, 200, 92, 0.27);
  }

  .visualizer[data-state="ANSWERING"] {
    --state-color: #c4a7ff;
    --state-glow: rgba(196, 167, 255, 0.45);

    border-color: rgba(196, 167, 255, 0.28);
  }

  .visualizer[data-state="COMPLETE"] {
    --state-color: #34d399;
    --state-glow: rgba(52, 211, 153, 0.48);

    border-color: rgba(52, 211, 153, 0.3);
  }

  .signal {
    display: flex;
    align-items: center;
    justify-content: center;

    gap: 3px;

    width: 25px;
    height: 24px;

    flex: 0 0 auto;
  }

  .signal-bar {
    width: 4px;
    height: 10px;

    border-radius: 999px;

    background: var(--state-color);

    box-shadow:
      0 0 6px var(--state-glow);

    opacity: 0.75;

    transform-origin: center;

    transition:
      background 220ms ease,
      box-shadow 220ms ease;
  }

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

  .visualizer[data-state="IDLE"] .signal-bar {
    animation:
      minimal-ready 2.8s ease-in-out infinite;
  }

  .visualizer[data-state="IDLE"] .signal-bar:nth-child(2) {
    animation-delay: 140ms;
  }

  .visualizer[data-state="IDLE"] .signal-bar:nth-child(3) {
    animation-delay: 280ms;
  }

  /*
   * THINKING
   */

  .visualizer[data-state="THINKING"] .signal-bar {
    animation:
      minimal-thinking 0.72s ease-in-out infinite;
  }

  .visualizer[data-state="THINKING"] .signal-bar:nth-child(2) {
    animation-delay: 120ms;
  }

  .visualizer[data-state="THINKING"] .signal-bar:nth-child(3) {
    animation-delay: 240ms;
  }

  /*
   * ANSWERING
   */

  .visualizer[data-state="ANSWERING"] .signal-bar {
    animation:
      minimal-answering 0.52s ease-in-out infinite;
  }

  .visualizer[data-state="ANSWERING"] .signal-bar:nth-child(2) {
    animation-delay: 90ms;
  }

  .visualizer[data-state="ANSWERING"] .signal-bar:nth-child(3) {
    animation-delay: 180ms;
  }

  /*
   * COMPLETE
   */

  .visualizer[data-state="COMPLETE"] .signal-bar {
    animation:
      minimal-complete 0.9s ease-in-out both;
  }

  .visualizer[data-state="COMPLETE"] .signal-bar:nth-child(2) {
    animation-delay: 50ms;
  }

  .visualizer[data-state="COMPLETE"] .signal-bar:nth-child(3) {
    animation-delay: 100ms;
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

  :host([data-icon-only="true"]) .signal {
    width: 32px;
    height: 30px;
  }

  :host([data-icon-only="true"]) .signal-bar {
    width: 5px;
  }

  @keyframes minimal-ready {
    0%,
    100% {
      transform: scaleY(0.72);
      opacity: 0.55;
    }

    50% {
      transform: scaleY(1);
      opacity: 0.92;
    }
  }

  @keyframes minimal-thinking {
    0%,
    100% {
      transform: scaleY(0.55);
      opacity: 0.5;
    }

    50% {
      transform: scaleY(1.45);
      opacity: 1;
    }
  }

  @keyframes minimal-answering {
    0%,
    100% {
      transform: scaleY(0.7);
      opacity: 0.58;
    }

    50% {
      transform: scaleY(1.65);
      opacity: 1;
    }
  }

  @keyframes minimal-complete {
    0% {
      transform: scaleY(0.8);
      opacity: 0.7;
    }

    35% {
      transform: scaleY(1.8);
      opacity: 1;

      box-shadow:
        0 0 12px var(--state-color);
    }

    70% {
      transform: scaleY(1.05);
      opacity: 0.86;
    }

    100% {
      transform: scaleY(0.72);
      opacity: 0.58;

      box-shadow:
        0 0 6px var(--state-glow);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .visualizer[data-state="IDLE"] .signal-bar {
      animation-duration: 4s;
    }

    .visualizer[data-state="THINKING"] .signal-bar {
      animation-duration: 1.2s;
    }

    .visualizer[data-state="ANSWERING"] .signal-bar {
      animation-duration: 0.9s;
    }

    .visualizer[data-state="COMPLETE"] .signal-bar {
      animation-duration: 0.9s;
    }
  }
`;
