// Runtime sender metadata is supplied by Chrome, never by the message payload.
type Sender = Pick<chrome.runtime.MessageSender, "id" | "url" | "frameId" | "tab">;

export function trustedStateTabId(sender: Sender, extensionId: string): number | null {
  const tabId = sender.tab?.id;
  if (sender.id !== extensionId || sender.frameId !== 0 ||
      typeof tabId !== "number" || !Number.isSafeInteger(tabId) || tabId < 0 ||
      typeof sender.url !== "string") return null;
  try {
    return new URL(sender.url).origin === "https://chatgpt.com" ? tabId : null;
  } catch {
    return null;
  }
}

export function isTrustedQuerySender(sender: Sender, extensionId: string, popupUrl: string): boolean {
  return sender.id === extensionId && sender.url === popupUrl;
}
