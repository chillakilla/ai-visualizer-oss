import { INITIAL_AI_STATE } from "../core/state";

import type { AIState } from "../core/types";

type StateChangeHandler = (previousState: AIState, state: AIState) => void;

const SELECTORS = {
  userTurn: [
    '[data-turn="user"]',
    '[data-content-search-unit-key$=":user"]',
    '[data-message-author-role="user"]',
    '[data-message-role="user"]',
  ].join(","),
  answerActions: [
    '[data-testid="copy-turn-action-button"]',
    '[data-testid="good-response-turn-action-button"]',
    '[data-testid="bad-response-turn-action-button"]',
    '[data-testid="share-turn-action-button"]',
  ].join(","),
  workAnswerActions: [
    'button[aria-label="복사"]',
    'button[aria-label="응답 평가"]',
    'button[aria-label="공유"]',
    'button[aria-label="Copy"]',
    'button[aria-label="Rate response"]',
    'button[aria-label="Share"]',
  ].join(","),
  imageLoading: '[data-testid="image-gen-loading-game-board"]',
  stopButton: [
    '[data-testid="stop-button"]',
    '[data-stop-generating]',
    'button[aria-label="답변 중지"]',
    'button[aria-label="중지"]',
    'button[aria-label="Stop generating"]',
  ].join(","),

  workAssistantTurn: [
    '[data-turn="assistant"]',
    '[data-content-search-unit-key$=":assistant"]',
  ].join(","),
  workAnswerContent: '[data-markdown-text-style="assistant-message"]',
  standardAssistantTurn: '[data-message-author-role="assistant"]',
  loggedOutAssistantTurn: '[data-message-role="assistant"]',
} as const;

type ChatGPTDOMProfile = "work" | "standard" | "logged-out";

const PROFILE_SELECTORS: Record<ChatGPTDOMProfile, string> = {
  work: SELECTORS.workAssistantTurn,
  standard: SELECTORS.standardAssistantTurn,
  "logged-out": SELECTORS.loggedOutAssistantTurn,
};

const COMPLETE_DEBOUNCE_MS = 1000;
const COMPLETE_RETRY_MS = 300;
const COMPLETE_DISPLAY_MS = 1000;
// Work can pause its answer DOM while a command or web search is running.
// Give transient gaps time to recover when an extended task was observed.
const WORK_COMPLETION_FALLBACK_MS = 15000;
const ANSWER_STREAM_QUIET_MS = 1500;
const WORK_DURATION_PATTERN = String.raw`(?:\d+\s*(?:시간|분|초)\s*)+`;
const ACTIVE_WORK_DURATION_PATTERN = new RegExp(
  `${WORK_DURATION_PATTERN}동안\\s*작업\\s*중`,
  "i",
);
const VISIBLE_WORK_ACTIVITY_PATTERN = new RegExp(
  `^${WORK_DURATION_PATTERN}동안\\s*작업\\s*중(?:입니다)?$`,
  "i",
);
const COMPLETED_WORK_DURATION_PATTERN = new RegExp(
  `${WORK_DURATION_PATTERN}동안\\s*작업함`,
  "i",
);
const VISIBLE_COMPLETED_WORK_PATTERN = new RegExp(
  `^${WORK_DURATION_PATTERN}동안\\s*작업함$`,
  "i",
);

const RESPONSE_ERROR_PATTERNS = [
  /^there was an error generating a response\.?$/i,
  /^something went wrong\.?$/i,
  /^응답을 생성하는 중 오류가 발생했습니다\.?$/,
];

export function startChatGPTStateDetector(
  onStateChange: StateChangeHandler,
): () => void {
  // 이전 개발 버전에서 남긴 DOM 진단 스냅샷을 제거합니다.
  try {
    window.sessionStorage.removeItem("ai-visualizer-diagnostics");
  } catch {
    // sessionStorage 접근이 제한된 환경에서도 상태 감지는 계속합니다.
  }

  let currentState: AIState = INITIAL_AI_STATE;

  let generationCycleActive = false;
  let responseStarted = false;
  let extendedWorkSeen = false;

  let completeTimer: number | null = null;
  let idleTimer: number | null = null;
  let completionCandidateSince: number | null = null;
  let lastAnswerMutationAt: number | null = null;
  let activeWorkElement: Element | null = null;
  let previousCompletedWorkElements = new Set<Element>();
  let previousAssistantTurns = new Set<Element>();
  let cycleBoundary: Element | null = null;
  let lastDiagnostic = "";
  let diagnosticEntries: { at: number; state: AIState; reason: string }[] = [];

  // Never ingest page-written diagnostic records; keep only our own bounded metadata.
  function diagnose(reason: string): void {
    try {
      const key = "ai-visualizer-diagnostics";
      if (window.sessionStorage.getItem("ai-visualizer-debug") !== "1") {
        if (diagnosticEntries.length > 0) window.sessionStorage.removeItem(key);
        diagnosticEntries = [];
        lastDiagnostic = "";
        return;
      }
      if (reason === lastDiagnostic) return;
      lastDiagnostic = reason;
      diagnosticEntries.push({ at: Date.now(), state: currentState, reason });
      diagnosticEntries = diagnosticEntries.slice(-100);
      window.sessionStorage.setItem(key, JSON.stringify(diagnosticEntries));
    } catch {
      // Debug storage must never interrupt state detection.
    }
  }

  function belongsToCycle(element: Element): boolean {
    if (!generationCycleActive) return false;
    if (!cycleBoundary || !cycleBoundary.isConnected) return true;
    return !cycleBoundary.contains(element) && !element.contains(cycleBoundary) &&
      Boolean(cycleBoundary.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING);
  }

  function getCurrentAssistantTurns(profile: ChatGPTDOMProfile): Element[] {
    if (!generationCycleActive) return [];
    return getAssistantTurns(profile).filter((turn) =>
      !previousAssistantTurns.has(turn) && belongsToCycle(turn),
    );
  }

  function getCurrentAssistantTurn(profile = getDOMProfile()): Element | null {
    return getCurrentAssistantTurns(profile).at(-1) ?? null;
  }

  function getCycleSignalElements(): Element[] {
    const conversation = document.querySelector("main, [role=main]") ?? document.body;
    const walker = document.createTreeWalker(conversation, NodeFilter.SHOW_ELEMENT);
    // Skip the preceding history instead of rescanning every old work label.
    if (cycleBoundary?.isConnected && conversation.contains(cycleBoundary)) {
      walker.currentNode = cycleBoundary;
    }
    const elements: Element[] = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const element = node as Element;
      if (belongsToCycle(element) && element.matches("div, span, button")) {
        elements.push(element);
      }
    }
    return elements;
  }

  function hasCurrentAnswerActions(latestAssistant: Element): boolean {
    if (getDOMProfile() === "work") {
      // Work places controls outside the assistant's searchable content. Walk
      // only its ancestors, and bind each row to the preceding transcript turn.
      // This excludes old rows and the user's "메시지 복사" button.
      for (let container: Element | null = latestAssistant; container &&
          !container.matches('main, [role="main"], body'); container = container.parentElement) {
        const rows = container.querySelectorAll('.turn-action-controls');
        for (const row of rows) {
          if (!belongsToCycle(row)) continue;
          const precedingTurn = Array.from(container.querySelectorAll(
            `${SELECTORS.userTurn}, ${SELECTORS.workAssistantTurn}`,
          )).filter((turn) => !turn.contains(row) && Boolean(
            turn.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING,
          )).at(-1);
          if (precedingTurn !== latestAssistant && !latestAssistant.contains(row)) continue;
          if (Array.from(row.querySelectorAll(
            `${SELECTORS.answerActions}, ${SELECTORS.workAnswerActions}`,
          )).some(isVisible)) return true;
        }
        // Preserve the existing data-testid variant inside assistant content.
        if (container === latestAssistant && Array.from(
          container.querySelectorAll(SELECTORS.answerActions),
        ).some(isVisible)) return true;
      }
      return false;
    }
    // Standard ChatGPT places the action row beside the message inside a turn.
    const container = latestAssistant.closest('article, [data-testid^="conversation-turn-"], [data-turn="assistant"]') ?? latestAssistant;
    return Array.from(container.querySelectorAll(SELECTORS.answerActions)).some(isVisible);
  }

  function hasCurrentImageLoading(): boolean {
    const boards = Array.from(document.querySelectorAll(SELECTORS.imageLoading));
    if (boards.length === 0) return false;
    const lastUser = generationCycleActive ? null :
      Array.from(document.querySelectorAll(SELECTORS.userTurn)).at(-1);
    return boards.some((element) =>
      !element.closest(SELECTORS.userTurn) && isVisible(element) &&
      (generationCycleActive ? belongsToCycle(element) :
        !lastUser || (!lastUser.contains(element) && Boolean(
          lastUser.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING,
        ))),
    );
  }

  function setState(nextState: AIState): void {
    if (currentState === nextState) {
      return;
    }

    const previousState = currentState;
    currentState = nextState;

    onStateChange(previousState, nextState);
    diagnose(`state:${previousState}->${nextState}`);
  }

  function isVisible(element: Element | null): boolean {
    if (!(element instanceof HTMLElement)) {
      return false;
    }

    const style = window.getComputedStyle(element);

    if (style.display === "none" || style.visibility === "hidden") {
      return false;
    }

    return element.getClientRects().length > 0;
  }

  function getDOMProfile(): ChatGPTDOMProfile {
    if (document.querySelector(SELECTORS.workAssistantTurn)) {
      return "work";
    }

    if (document.querySelector(SELECTORS.standardAssistantTurn)) {
      return "standard";
    }

    return "logged-out";
  }

  function getAssistantTurns(profile: ChatGPTDOMProfile): Element[] {
    return Array.from(
      document.querySelectorAll(PROFILE_SELECTORS[profile]),
    );
  }

  function getLatestAssistantTurn(
    profile = getDOMProfile(),
  ): Element | null {
    const turns = getAssistantTurns(profile);

    return turns.at(-1) ?? null;
  }

  function isGenerating(): boolean {
    if (hasCurrentImageLoading()) return true;

    if (Array.from(document.querySelectorAll(SELECTORS.stopButton)).some(isVisible)) {
      return true;
    }

    const profile = getDOMProfile();
    const latestAssistant = generationCycleActive
      ? getCurrentAssistantTurn(profile)
      : getLatestAssistantTurn(profile);

    // The Work composer replaces its stop button with Send while a draft is
    // being typed, even though the current response is still streaming.
    if (generationCycleActive && profile === "work" && hasVisibleWorkActivity()) {
      return true;
    }

    if (
      generationCycleActive &&
      responseStarted &&
      lastAnswerMutationAt !== null &&
      Date.now() - lastAnswerMutationAt < ANSWER_STREAM_QUIET_MS
    ) {
      return true;
    }

    if (!latestAssistant) {
      return false;
    }

    if (profile === "logged-out") {
      return !latestAssistant.hasAttribute("data-message-complete");
    }

    if (
      profile === "work" &&
      (hasActiveWorkSignal(latestAssistant) || hasExtendedWorkSignal(latestAssistant))
    ) {
      return true;
    }

    return latestAssistant.getAttribute("aria-busy") === "true";
  }

  function mutationTouchesAssistant(records: MutationRecord[]): boolean {
    const profile = getDOMProfile();
    const assistantSelector = PROFILE_SELECTORS[profile];
    const currentTurns = getCurrentAssistantTurns(profile);
    const latestAssistant = currentTurns.at(-1);

    if (!latestAssistant || records.length === 0) {
      return false;
    }

    if (profile === "work") {
      // A tool or status turn can appear after the answer that is streaming.
      const workAnswerChanged = currentTurns.some((turn) => {
        const bodies = Array.from(turn.querySelectorAll(SELECTORS.workAnswerContent));
        if (turn.matches(SELECTORS.workAnswerContent)) bodies.unshift(turn);
        return bodies.some((body) =>
          body.closest(assistantSelector) === turn &&
          Boolean(body.textContent?.trim()) &&
          records.some((record) => {
            if (record.type === "characterData") return body.contains(record.target);
            return record.type === "childList" && Array.from(record.addedNodes).some(
              (node) => body.contains(node) || node.contains(body),
            );
          }),
        );
      });
      if (workAnswerChanged) return true;
      if (latestAssistant.hasAttribute("data-content-search-unit-key")) return false;
    }

    for (const record of records) {
      if (record.type === "attributes") continue;
      const target =
        record.target instanceof Element
          ? record.target
          : record.target.parentElement;

      if (!target) {
        continue;
      }

      const assistant = target.closest(assistantSelector);

      if (assistant === latestAssistant) {
        return true;
      }

      for (const node of record.addedNodes) {
        if (!(node instanceof Element)) {
          continue;
        }

        if (
          node.matches(assistantSelector) ||
          node.closest(assistantSelector) === latestAssistant ||
          latestAssistant.contains(node) ||
          node.contains(latestAssistant)
        ) {
          return true;
        }
      }
    }

    return false;
  }

  function getDirectText(element: Element): string {
    return Array.from(element.childNodes)
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent ?? "")
      .join(" ")
      .trim()
      .replace(/\s+/g, " ");
  }

  function getActivitySignalText(element: Element): string {
    const directText = getDirectText(element);
    const ariaLabel = element.getAttribute("aria-label") ?? "";

    return `${directText} ${ariaLabel}`.trim();
  }

  function hasResponseError(latestAssistant: Element): boolean {
    return Array.from(
      latestAssistant.querySelectorAll('[role="alert"], div, p, span'),
    ).some((element) => {
      const text = getDirectText(element);

      return RESPONSE_ERROR_PATTERNS.some((pattern) => pattern.test(text));
    });
  }

  function hasActiveWorkSignal(latestAssistant: Element): boolean {
    const activeDurationPattern =
      /(?:working\s+for\s+\d+|\d+\s*(?:seconds?|minutes?|hours?)\s+working)/i;

    return Array.from(
      latestAssistant.querySelectorAll("button, div, span"),
    ).some((element) => {
      if (!isVisible(element) || element.closest(SELECTORS.workAnswerContent)) {
        return false;
      }

      const text = getActivitySignalText(element);

      if (!text) {
        return false;
      }

      const className =
        element instanceof HTMLElement ? element.className.toString() : "";

      return (
        (className.includes("loading-shimmer-tertiary") &&
          /작업\s*중|working|searching/i.test(text)) ||
        ACTIVE_WORK_DURATION_PATTERN.test(text) ||
        activeDurationPattern.test(text)
      );
    });
  }

  function hasVisibleWorkActivity(): boolean {
    const englishActivityPattern = /^working\s+for\s+\d+\s*(?:seconds?|minutes?|hours?)?$/i;
    const searchActivityPattern = /^(?:(?:웹사이트|사이트)\s*\d+\s*개\s*검색\s*중|searching\s+\d+\s+(?:web)?sites?)$/i;

    function isActive(element: Element): boolean {
      return (
        element.isConnected &&
        belongsToCycle(element) &&
        !element.closest(SELECTORS.workAnswerContent) &&
        !element.closest('[data-content-search-unit-key$=":user"]') &&
        (VISIBLE_WORK_ACTIVITY_PATTERN.test(getDirectText(element)) ||
          englishActivityPattern.test(getDirectText(element)) ||
          searchActivityPattern.test(getDirectText(element))) &&
        isVisible(element)
      );
    }

    if (activeWorkElement && isActive(activeWorkElement)) {
      return true;
    }

    activeWorkElement = getCycleSignalElements().find(
      isActive,
    ) ?? null;

    return activeWorkElement !== null;
  }

  function getVisibleCompletedWorkElements(): Element[] {
    return getCycleSignalElements().filter(
      (element) =>
        belongsToCycle(element) &&
        !element.closest(SELECTORS.workAnswerContent) &&
        !element.closest('[data-content-search-unit-key$=":user"]') &&
        VISIBLE_COMPLETED_WORK_PATTERN.test(getDirectText(element)) &&
        isVisible(element),
    );
  }

  function hasNewCompletedWorkSignal(): boolean {
    return getVisibleCompletedWorkElements().some(
      (element) => !previousCompletedWorkElements.has(element),
    );
  }

  function hasExtendedWorkSignal(latestAssistant: Element): boolean {
    const extendedActivityPattern =
      /(?:(?:웹사이트|사이트)\s*\d+\s*개\s*검색\s*중|working\s+for\s+\d+|searching\s+\d+\s+(?:web)?sites?)/i;

    return Array.from(
      latestAssistant.querySelectorAll("button, div, span"),
    ).some(
      (element) =>
        isVisible(element) &&
        !element.closest(SELECTORS.workAnswerContent) &&
        (ACTIVE_WORK_DURATION_PATTERN.test(getActivitySignalText(element)) ||
          extendedActivityPattern.test(getActivitySignalText(element))),
    );
  }

  function hasCompletedWorkSignal(latestAssistant: Element): boolean {
    const completedDurationPattern =
      /worked\s+for\s+\d+/i;

    return Array.from(
      latestAssistant.querySelectorAll("button, div, span"),
    ).some(
      (element) =>
        !element.closest(SELECTORS.workAnswerContent) &&
        (COMPLETED_WORK_DURATION_PATTERN.test(getActivitySignalText(element)) ||
          completedDurationPattern.test(getActivitySignalText(element))),
    );
  }

  function canConfirmCompletion(): boolean {
    const profile = getDOMProfile();

    const latestAssistant = getCurrentAssistantTurn(profile);
    if (latestAssistant === null) {
      // A submission stopped before producing any response should return to idle.
      if (completionCandidateSince !== null &&
          Date.now() - completionCandidateSince >= WORK_COMPLETION_FALLBACK_MS) {
        diagnose("generation-reset:no-response");
        resetGenerationCycle();
      } else {
        diagnose("completion-held:no-current-response");
      }
      return false;
    }
    if (profile === "work" && (hasActiveWorkSignal(latestAssistant) || hasVisibleWorkActivity())) {
      diagnose("completion-held:work-active");
      return false;
    }
    if (responseStarted && hasCurrentAnswerActions(latestAssistant)) {
      diagnose("completion-confirmed:current-answer-actions");
      return true;
    }
    if (profile !== "work") {
      diagnose("completion-confirmed:generation-stopped");
      return true;
    }

    if (
      !extendedWorkSeen ||
      hasCompletedWorkSignal(latestAssistant) ||
      (responseStarted && hasNewCompletedWorkSignal())
    ) {
      diagnose("completion-confirmed:work-finished");
      return true;
    }
    const fallbackReady = completionCandidateSince !== null &&
      Date.now() - completionCandidateSince >= WORK_COMPLETION_FALLBACK_MS;
    diagnose(fallbackReady ? "completion-confirmed:fallback" : "completion-held:awaiting-work-finish");
    return fallbackReady;
  }

  function cancelCompletion(): void {
    if (completeTimer !== null) {
      window.clearTimeout(completeTimer);
      completeTimer = null;
    }

    if (idleTimer !== null) {
      window.clearTimeout(idleTimer);
      idleTimer = null;
    }
  }

  function resetGenerationCycle(): void {
    cancelCompletion();

    generationCycleActive = false;
    responseStarted = false;
    extendedWorkSeen = false;
    completionCandidateSince = null;
    lastAnswerMutationAt = null;
    activeWorkElement = null;
    previousCompletedWorkElements.clear();
    previousAssistantTurns.clear();
    cycleBoundary = null;

    setState(INITIAL_AI_STATE);
  }

  function beginGenerationCycle(alreadyGenerating = false): void {
    cancelCompletion();

    generationCycleActive = true;
    responseStarted = false;
    extendedWorkSeen = false;
    completionCandidateSince = null;
    lastAnswerMutationAt = null;
    activeWorkElement = null;
    previousAssistantTurns = new Set(getAssistantTurns(getDOMProfile()));
    // Anchor before the new user/assistant messages appear. Old action rows and
    // old work labels cannot finish the new generation cycle.
    const transcript = Array.from(document.querySelectorAll(
      `${SELECTORS.userTurn}, ${PROFILE_SELECTORS[getDOMProfile()]}`,
    ));
    cycleBoundary = alreadyGenerating
      ? Array.from(document.querySelectorAll(SELECTORS.userTurn)).at(-1) ?? null
      : transcript.at(-1) ?? null;
    if (alreadyGenerating) {
      previousAssistantTurns = new Set(Array.from(previousAssistantTurns).filter(
        (turn) => !belongsToCycle(turn),
      ));
    }
    previousCompletedWorkElements = new Set(getVisibleCompletedWorkElements());

    setState("THINKING");
  }

  function markAnswering(): void {
    if (responseStarted) {
      return;
    }

    responseStarted = true;

    setState("ANSWERING");
  }

  function scheduleCompletion(): void {
    if (completeTimer !== null) {
      return;
    }

    if (completionCandidateSince === null) {
      completionCandidateSince = Date.now();
    }


    completeTimer = window.setTimeout(function confirmCompletionWhenReady() {
      completeTimer = null;

      if (!generationCycleActive) {
        return;
      }

      if (isGenerating()) {
        completionCandidateSince = null;

        completeTimer = window.setTimeout(
          confirmCompletionWhenReady,
          COMPLETE_RETRY_MS,
        );

        return;
      }

      if (completionCandidateSince === null) {
        completionCandidateSince = Date.now();
      }

      if (!canConfirmCompletion()) {
        if (!generationCycleActive) return;
        completeTimer = window.setTimeout(
          confirmCompletionWhenReady,
          COMPLETE_RETRY_MS,
        );

        return;
      }


      generationCycleActive = false;
      responseStarted = false;
      extendedWorkSeen = false;
      completionCandidateSince = null;
      lastAnswerMutationAt = null;
      activeWorkElement = null;
      previousCompletedWorkElements.clear();
      previousAssistantTurns.clear();
      cycleBoundary = null;

      setState("COMPLETE");

      idleTimer = window.setTimeout(function resetToIdleWhenReady() {
        idleTimer = null;

        if (currentState !== "COMPLETE") {
          return;
        }

        if (isGenerating()) {
          idleTimer = window.setTimeout(resetToIdleWhenReady, 300);
          return;
        }

        setState(INITIAL_AI_STATE);
      }, COMPLETE_DISPLAY_MS);
    }, COMPLETE_DEBOUNCE_MS);
  }

  function evaluate(records: MutationRecord[]): void {
    const profile = getDOMProfile();
    const latestAssistant = getCurrentAssistantTurn(profile);
    const extendedWorkSignal =
      profile === "work" &&
      ((latestAssistant !== null && hasExtendedWorkSignal(latestAssistant)) ||
        (generationCycleActive && hasVisibleWorkActivity()));
    const generating = isGenerating();
    const responseError =
      generationCycleActive &&
      !generating &&
      latestAssistant !== null &&
      hasResponseError(latestAssistant);

    if (responseError) {
      resetGenerationCycle();
      return;
    }

    if (generating && !generationCycleActive) {
      beginGenerationCycle(true);
    }

    if (generationCycleActive && extendedWorkSignal) {
      extendedWorkSeen = true;
    }

    const answerChanged = generationCycleActive && mutationTouchesAssistant(records);

    if (answerChanged) {
      lastAnswerMutationAt = Date.now();
    }

    if (
      generationCycleActive &&
      !responseStarted &&
      (answerChanged || hasCurrentImageLoading())
    ) {
      markAnswering();
    }

    if (generating) {
      completionCandidateSince = null;

      if (completeTimer !== null) {
        window.clearTimeout(completeTimer);
        completeTimer = null;
      }

      return;
    }

    if (generationCycleActive) {
      scheduleCompletion();
    }
  }

  // Start when the composer submits, even if a UI variant does not expose
  // the stop button before creating the assistant turn.
  function handleComposerSubmit(event: Event): void {
    const form = event.target;

    if (
      !(form instanceof HTMLFormElement) ||
      !form.querySelector('#prompt-textarea, [data-testid="composer-text-input"]') ||
      generationCycleActive
    ) {
      return;
    }

    beginGenerationCycle();
  }

  document.addEventListener("submit", handleComposerSubmit, true);

  const observer = new MutationObserver((records) => {
    evaluate(records);
  });

  observer.observe(document.documentElement, {
    childList: true,
    characterData: true,
    subtree: true,
    attributes: true,
    attributeFilter: [
      "aria-busy",
      "aria-label",
      "data-testid",
      "data-assistant-content-started",
      "data-message-complete",
      "data-message-role",
      "data-stop-generating",
    ],
  });

  // A final text mutation may arrive before the composer changes. Recheck only
  // during an active cycle so completion does not require another DOM mutation.
  const evaluationTimer = window.setInterval(() => {
    if (generationCycleActive) evaluate([]);
  }, COMPLETE_RETRY_MS);

  return () => {
    window.clearInterval(evaluationTimer);
    observer.disconnect();
    document.removeEventListener("submit", handleComposerSubmit, true);
    cancelCompletion();
  };
}

