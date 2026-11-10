import {
  AiAssistantChatMessagesStorageKey,
  AiAssistantChatOpenStorageKey,
  AiAssistantChatStorageVersion,
  AiAssistantChatStorageVersionKey,
  AiAssistantDisbursementVoucherPrefillStorageKey,
  AiAssistantLauncherCorner,
  AiAssistantLauncherPositionStorageKey,
  AiAssistantMaxStoredMessages,
  AiAssistantPurchaseOrderPrefillStorageKey,
  AiAssistantPurchaseRequestPrefillStorageKey,
  AiAssistantTermsMaintenancePendingActionStorageKey,
  AiAssistantWelcomeMessage,
} from "@gr8books/frontend/shared/constants/ai-assistant/AiAssistantConstants";
import type {
  AiAssistantChatMessage,
  AiAssistantDisbursementVoucherPrefill,
  AiAssistantLauncherCorner as AiAssistantLauncherCornerType,
  AiAssistantPurchaseOrderPrefill,
  AiAssistantPurchaseRequestPrefill,
  AiAssistantTermsMaintenanceAction,
} from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";

export const AiAssistantInitialMessages: AiAssistantChatMessage[] = [
  {
    role: "assistant",
    content: AiAssistantWelcomeMessage,
  },
];

export function LoadAiAssistantChatMessages() {
  if (typeof window === "undefined") {
    return AiAssistantInitialMessages;
  }

  try {
    if (!IsAiAssistantStorageCurrent()) {
      ResetAiAssistantStoredMessages();
      return AiAssistantInitialMessages;
    }

    const stored = window.localStorage.getItem(AiAssistantChatMessagesStorageKey);

    if (!stored) {
      return AiAssistantInitialMessages;
    }

    const parsed = JSON.parse(stored) as AiAssistantChatMessage[];

    if (!Array.isArray(parsed) || parsed.length === 0) {
      return AiAssistantInitialMessages;
    }

    const messages = parsed.filter(IsValidAiAssistantMessage);

    return messages.length > 0 ? messages.slice(-AiAssistantMaxStoredMessages) : AiAssistantInitialMessages;
  } catch {
    return AiAssistantInitialMessages;
  }
}

export function SaveAiAssistantChatMessages(messages: AiAssistantChatMessage[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(AiAssistantChatStorageVersionKey, AiAssistantChatStorageVersion);
  window.localStorage.setItem(AiAssistantChatMessagesStorageKey, JSON.stringify(messages.slice(-AiAssistantMaxStoredMessages)));
}

export function LoadAiAssistantChatOpenState() {
  if (typeof window === "undefined") {
    return false;
  }

  return window.localStorage.getItem(AiAssistantChatOpenStorageKey) === "1";
}

export function SaveAiAssistantChatOpenState(isOpen: boolean) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(AiAssistantChatOpenStorageKey, isOpen ? "1" : "0");
}

export function LoadAiAssistantLauncherCorner(): AiAssistantLauncherCornerType | null {
  if (typeof window === "undefined") {
    return null;
  }

  const storedCorner = window.localStorage.getItem(AiAssistantLauncherPositionStorageKey);

  return IsAiAssistantLauncherCorner(storedCorner) ? storedCorner : null;
}

export function SaveAiAssistantLauncherCorner(corner: AiAssistantLauncherCornerType) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(AiAssistantLauncherPositionStorageKey, corner);
}

export function SaveAiAssistantPurchaseRequestPrefill(prefill: AiAssistantPurchaseRequestPrefill | undefined) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(AiAssistantPurchaseRequestPrefillStorageKey, JSON.stringify(prefill ?? {}));
}

export function SaveAiAssistantPurchaseOrderPrefill(prefill: AiAssistantPurchaseOrderPrefill | undefined) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(AiAssistantPurchaseOrderPrefillStorageKey, JSON.stringify(prefill ?? {}));
}

export function SaveAiAssistantDisbursementVoucherPrefill(prefill: AiAssistantDisbursementVoucherPrefill | undefined) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(AiAssistantDisbursementVoucherPrefillStorageKey, JSON.stringify(prefill ?? {}));
}

export function SaveAiAssistantTermsMaintenancePendingAction(action: AiAssistantTermsMaintenanceAction) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(AiAssistantTermsMaintenancePendingActionStorageKey, JSON.stringify(action));
}

export function LoadAiAssistantTermsMaintenancePendingAction() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const stored = window.localStorage.getItem(AiAssistantTermsMaintenancePendingActionStorageKey);

    if (!stored) {
      return null;
    }

    const parsed = JSON.parse(stored) as AiAssistantTermsMaintenanceAction;

    return IsTermsMaintenanceAssistantAction(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function ClearAiAssistantTermsMaintenancePendingAction() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(AiAssistantTermsMaintenancePendingActionStorageKey);
}

export function ClearAiAssistantStorage() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(AiAssistantChatMessagesStorageKey);
  window.localStorage.removeItem(AiAssistantChatOpenStorageKey);
  window.localStorage.removeItem(AiAssistantChatStorageVersionKey);
  window.localStorage.removeItem(AiAssistantPurchaseRequestPrefillStorageKey);
  window.localStorage.removeItem(AiAssistantPurchaseOrderPrefillStorageKey);
  window.localStorage.removeItem(AiAssistantDisbursementVoucherPrefillStorageKey);
  window.localStorage.removeItem(AiAssistantTermsMaintenancePendingActionStorageKey);
}

function IsValidAiAssistantMessage(message: AiAssistantChatMessage): message is AiAssistantChatMessage {
  return (
    (message.role === "user" || message.role === "assistant") && typeof message.content === "string" && message.content.trim().length > 0
  );
}

function IsAiAssistantStorageCurrent() {
  return window.localStorage.getItem(AiAssistantChatStorageVersionKey) === AiAssistantChatStorageVersion;
}

function IsTermsMaintenanceAssistantAction(action: AiAssistantTermsMaintenanceAction): action is AiAssistantTermsMaintenanceAction {
  return (
    action?.type === "terms_maintenance" &&
    action.moduleCode === "TM" &&
    ["open", "search", "filter_status", "prepare_add", "preview_edit"].includes(action.command)
  );
}

function IsAiAssistantLauncherCorner(corner: string | null): corner is AiAssistantLauncherCornerType {
  return Object.values(AiAssistantLauncherCorner).some((value) => value === corner);
}

function ResetAiAssistantStoredMessages() {
  window.localStorage.setItem(AiAssistantChatStorageVersionKey, AiAssistantChatStorageVersion);
  window.localStorage.removeItem(AiAssistantChatMessagesStorageKey);
}
