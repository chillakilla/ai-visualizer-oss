export const ORB_STYLES = `
  :host {
    all: initial;
  }

  .visualizer {
    --state-color: #60a5fa;
    --state-glow: rgba(96, 165, 250, 0.28);
    --state-glow-strong: rgba(96, 165, 250, 0.58);

    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    gap: 5px;

    min-width: 54px;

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
      color 220ms ease,
      border-color 220ms ease,
      background 220ms ease,
      box-shadow 220ms ease;
  }

  /*
   * State colors
   */

  .visualizer[data-state="IDLE"] {
    --state-color: #60a5fa;
    --state-glow: rgba(96, 165, 250, 0.3);
    --state-glow-strong: rgba(96, 165, 250, 0.68);

    border-color: rgba(96, 165, 250, 0.22);

    box-shadow:
      0 5px 22px rgba(0, 0, 0, 0.34),
      0 0 18px rgba(96, 165, 250, 0.07);
  }

  .visualizer[data-state="THINKING"] {
    --state-color: #e8c85c;
    --state-glow: rgba(232, 200, 92, 0.34);
    --state-glow-strong: rgba(232, 200, 92, 0.68);

    border-color: rgba(232, 200, 92, 0.27);

    box-shadow:
      0 5px 22px rgba(0, 0, 0, 0.34),
      0 0 20px rgba(232, 200, 92, 0.1);
  }

  .visualizer[data-state="ANSWERING"] {
    --state-color: #c4a7ff;
    --state-glow: rgba(196, 167, 255, 0.35);
    --state-glow-strong: rgba(196, 167, 255, 0.7);

    border-color: rgba(196, 167, 255, 0.28);

    box-shadow:
      0 5px 22px rgba(0, 0, 0, 0.34),
      0 0 20px rgba(196, 167, 255, 0.1);
  }

  .visualizer[data-state="COMPLETE"] {
    --state-color: #34d399;
    --state-glow: rgba(52, 211, 153, 0.36);
    --state-glow-strong: rgba(52, 211, 153, 0.7);

    border-color: rgba(52, 211, 153, 0.28);

    box-shadow:
      0 5px 22px rgba(0, 0, 0, 0.34),
      0 0 20px rgba(52, 211, 153, 0.1);
  }

  /*
   * Orb
   */

  .orb-shell {
    position: relative;

    width: 24px;
    height: 24px;

    flex: 0 0 auto;

    transform: translateZ(0);
  }

  .orb-aura,
  .orb-ring,
  .orb-core {
    position: absolute;

    border-radius: 50%;

    pointer-events: none;
  }

  .orb-aura {
    inset: -5px;

    background:
      radial-gradient(
        circle,
        var(--state-glow) 0%,
        rgba(0, 0, 0, 0) 70%
      );

    opacity: 0.45;

    transform: scale(0.9);
  }

  .orb-ring {
    inset: 1px;

    border: 1px solid var(--state-color);

    opacity: 0.28;

    transform: scale(0.92);
  }

  .orb-core {
    inset: 5px;

    background: var(--state-color);

    box-shadow:
      0 0 7px var(--state-glow),
      0 0 12px var(--state-glow);

    opacity: 0.9;

    transform: scale(1);

    transition:
      background 220ms ease,
      box-shadow 220ms ease;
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
      color 220ms ease,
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

  :host([data-icon-only="true"]) .orb-shell {
    width: 30px;
    height: 30px;
  }

  :host([data-icon-only="true"]) .orb-core {
    inset: 6px;

    box-shadow:
      0 0 9px var(--state-glow-strong),
      0 0 18px var(--state-glow);
  }

  :host([data-icon-only="true"]) .orb-ring {
    inset: 1px;
  }

  :host([data-icon-only="true"]) .orb-aura {
    inset: -7px;
  }

  /*
   * State motion
   */

  .visualizer[data-state="IDLE"] .orb-core {
    animation:
      ready-core 3.8s ease-in-out infinite;
  }

  .visualizer[data-state="IDLE"] .orb-aura {
    animation:
      ready-aura 3.8s ease-in-out infinite;
  }

  .visualizer[data-state="IDLE"] .orb-ring {
    opacity: 0.28;

    box-shadow:
      0 0 5px rgba(96, 165, 250, 0.26),
      0 0 11px rgba(96, 165, 250, 0.12);

    animation:
      ready-ring 5.2s ease-in-out infinite;
  }

  .visualizer[data-state="THINKING"] .orb-core {
    animation:
      thinking-core 1.25s ease-in-out infinite;
  }

  .visualizer[data-state="THINKING"] .orb-aura {
    animation:
      thinking-aura 1.25s ease-in-out infinite;
  }

  .visualizer[data-state="THINKING"] .orb-ring {
    border-width: 1.5px;

    border-top-color: transparent;
    border-left-color: rgba(232, 200, 92, 0.22);

    opacity: 0.9;

    animation:
      thinking-ring 1.5s linear infinite;
  }

  .visualizer[data-state="ANSWERING"] .orb-core {
    animation:
      answering-core 0.52s ease-in-out infinite;
  }

  .visualizer[data-state="ANSWERING"] .orb-aura {
    animation:
      answering-aura 0.52s ease-in-out infinite;
  }

  .visualizer[data-state="ANSWERING"] .orb-ring {
    opacity: 0;

    animation:
      answering-ring 0.82s ease-out infinite;
  }

  .visualizer[data-state="COMPLETE"] .orb-core {
    animation:
      complete-core 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  .visualizer[data-state="COMPLETE"] .orb-aura {
    animation:
      complete-aura 0.9s ease-out both;
  }

  .visualizer[data-state="COMPLETE"] .orb-ring {
    animation:
      complete-ring 0.85s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  @keyframes ready-core {
    0%,
    100% {
      transform: scale(0.92);
      opacity: 0.72;

      box-shadow:
        0 0 6px var(--state-glow),
        0 0 11px var(--state-glow);
    }

    50% {
      transform: scale(1.07);
      opacity: 1;

      box-shadow:
        0 0 9px var(--state-glow-strong),
        0 0 18px var(--state-glow);
    }
  }

  @keyframes ready-aura {
    0%,
    100% {
      transform: scale(0.8);
      opacity: 0.2;
    }

    50% {
      transform: scale(1.1);
      opacity: 0.58;
    }
  }

  @keyframes ready-ring {
    0%,
    100% {
      transform: scale(0.88);
      opacity: 0.18;
    }

    50% {
      transform: scale(1.1);
      opacity: 0.48;
    }
  }

  @keyframes thinking-core {
    0%,
    100% {
      transform: scale(0.82);
      opacity: 0.62;

      box-shadow:
        0 0 6px var(--state-glow),
        0 0 11px var(--state-glow);
    }

    50% {
      transform: scale(1.12);
      opacity: 1;

      box-shadow:
        0 0 10px var(--state-glow-strong),
        0 0 20px var(--state-glow);
    }
  }

  @keyframes thinking-aura {
    0%,
    100% {
      transform: scale(0.75);
      opacity: 0.22;
    }

    50% {
      transform: scale(1.12);
      opacity: 0.7;
    }
  }

  @keyframes thinking-ring {
    from {
      transform: rotate(0deg) scale(0.94);
    }

    to {
      transform: rotate(360deg) scale(0.94);
    }
  }

  @keyframes answering-core {
    0%,
    100% {
      transform: scale(0.88);
      opacity: 0.76;

      box-shadow:
        0 0 6px var(--state-glow),
        0 0 12px var(--state-glow);
    }

    50% {
      transform: scale(1.16);
      opacity: 1;

      box-shadow:
        0 0 11px var(--state-glow-strong),
        0 0 22px var(--state-glow);
    }
  }

  @keyframes answering-aura {
    0%,
    100% {
      transform: scale(0.8);
      opacity: 0.3;
    }

    50% {
      transform: scale(1.2);
      opacity: 0.68;
    }
  }

  @keyframes answering-ring {
    0% {
      transform: scale(0.62);
      opacity: 0.9;
    }

    70% {
      opacity: 0.38;
    }

    100% {
      transform: scale(1.38);
      opacity: 0;
    }
  }

  @keyframes complete-core {
    0% {
      transform: scale(0.82);
      opacity: 0.72;
    }

    35% {
      transform: scale(1.42);
      opacity: 1;

      box-shadow:
        0 0 13px var(--state-glow-strong),
        0 0 26px var(--state-glow-strong);
    }

    65% {
      transform: scale(1.08);
      opacity: 0.94;

      box-shadow:
        0 0 9px var(--state-glow-strong),
        0 0 17px var(--state-glow);
    }

    100% {
      transform: scale(0.92);
      opacity: 0.72;

      box-shadow:
        0 0 6px var(--state-glow),
        0 0 11px var(--state-glow);
    }
  }

  @keyframes complete-aura {
    0% {
      transform: scale(0.6);
      opacity: 0;
    }

    35% {
      transform: scale(1.45);
      opacity: 0.95;
    }

    65% {
      transform: scale(1.08);
      opacity: 0.48;
    }

    100% {
      transform: scale(0.8);
      opacity: 0.2;
    }
  }

  @keyframes complete-ring {
    0% {
      transform: scale(0.68);
      opacity: 1;
    }

    38% {
      transform: scale(1.45);
      opacity: 0.65;
    }

    68% {
      transform: scale(1.08);
      opacity: 0.38;
    }

    100% {
      transform: scale(0.88);
      opacity: 0.18;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .visualizer[data-state="IDLE"] .orb-core,
    .visualizer[data-state="IDLE"] .orb-aura,
    .visualizer[data-state="IDLE"] .orb-ring {
      animation-duration: 5.5s;
    }

    .visualizer[data-state="THINKING"] .orb-core,
    .visualizer[data-state="THINKING"] .orb-aura,
    .visualizer[data-state="THINKING"] .orb-ring {
      animation-duration: 2.4s;
    }

    .visualizer[data-state="ANSWERING"] .orb-core,
    .visualizer[data-state="ANSWERING"] .orb-aura,
    .visualizer[data-state="ANSWERING"] .orb-ring {
      animation-duration: 1.4s;
    }
  }
`;
