import {
  AiAssistantChatMessagesStorageKey,
  AiAssistantChatOpenStorageKey,
  AiAssistantChatStorageVersion,
  AiAssistantChatStorageVersionKey,
  AiAssistantDeliveryReceiptPrefillStorageKey,
  AiAssistantDisbursementVoucherPrefillStorageKey,
  AiAssistantLauncherCorner,
  AiAssistantLauncherPositionStorageKey,
  AiAssistantMaxStoredMessages,
  AiAssistantPurchaseOrderPrefillStorageKey,
  AiAssistantPurchaseRequestPrefillStorageKey,
  AiAssistantSalesInvoicePrefillStorageKey,
  AiAssistantSalesOrderPrefillStorageKey,
  AiAssistantSalesQuotationPrefillStorageKey,
  AiAssistantTransactionPrefillStorageKey,
  AiAssistantTermsMaintenancePendingActionStorageKey,
  AiAssistantWelcomeMessage,
} from "@gr8books/frontend/shared/constants/ai-assistant/AiAssistantConstants";
import type {
  AiAssistantChatMessage,
  AiAssistantDeliveryReceiptPrefill,
  AiAssistantDisbursementVoucherPrefill,
  AiAssistantLauncherCorner as AiAssistantLauncherCornerType,
  AiAssistantPurchaseOrderPrefill,
  AiAssistantPurchaseRequestPrefill,
  AiAssistantSalesInvoicePrefill,
  AiAssistantSalesOrderPrefill,
  AiAssistantSalesQuotationPrefill,
  AiAssistantTransactionPrefill,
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

export function SaveAiAssistantTransactionPrefill(moduleCode: string, prefill: AiAssistantTransactionPrefill | undefined) {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(AiAssistantTransactionPrefillStorageKey, JSON.stringify({ moduleCode, prefill: prefill ?? {} }));
}

export function TakeAiAssistantTransactionPrefill(moduleCode: string): AiAssistantTransactionPrefill | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.sessionStorage.getItem(AiAssistantTransactionPrefillStorageKey);
    if (!stored) return null;
    const parsed = JSON.parse(stored) as { moduleCode?: string; prefill?: AiAssistantTransactionPrefill };
    if (parsed.moduleCode !== moduleCode) return null;
    window.sessionStorage.removeItem(AiAssistantTransactionPrefillStorageKey);
    return parsed.prefill ?? {};
  } catch {
    window.sessionStorage.removeItem(AiAssistantTransactionPrefillStorageKey);
    return null;
  }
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

export function SaveAiAssistantSalesQuotationPrefill(prefill: AiAssistantSalesQuotationPrefill | undefined) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(AiAssistantSalesQuotationPrefillStorageKey, JSON.stringify(prefill ?? {}));
}

export function SaveAiAssistantSalesOrderPrefill(prefill: AiAssistantSalesOrderPrefill | undefined) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(AiAssistantSalesOrderPrefillStorageKey, JSON.stringify(prefill ?? {}));
}

export function SaveAiAssistantSalesInvoicePrefill(prefill: AiAssistantSalesInvoicePrefill | undefined) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(AiAssistantSalesInvoicePrefillStorageKey, JSON.stringify(prefill ?? {}));
}

export function SaveAiAssistantDeliveryReceiptPrefill(prefill: AiAssistantDeliveryReceiptPrefill | undefined) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(AiAssistantDeliveryReceiptPrefillStorageKey, JSON.stringify(prefill ?? {}));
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
  window.sessionStorage.removeItem(AiAssistantTransactionPrefillStorageKey);
  window.localStorage.removeItem(AiAssistantPurchaseOrderPrefillStorageKey);
  window.localStorage.removeItem(AiAssistantDisbursementVoucherPrefillStorageKey);
  window.localStorage.removeItem(AiAssistantSalesQuotationPrefillStorageKey);
  window.localStorage.removeItem(AiAssistantSalesOrderPrefillStorageKey);
  window.localStorage.removeItem(AiAssistantSalesInvoicePrefillStorageKey);
  window.localStorage.removeItem(AiAssistantDeliveryReceiptPrefillStorageKey);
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
