import {
  AiAssistantNavigationStartEvent,
  AiAssistantTermsMaintenanceActionEvent,
} from "@gr8books/frontend/shared/constants/ai-assistant/AiAssistantConstants";
import {
  SaveAiAssistantPurchaseRequestPrefill,
  SaveAiAssistantTransactionPrefill,
  SaveAiAssistantTermsMaintenancePendingAction,
} from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantData";
import { getModuleRoute } from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { AiAssistantAction, AiAssistantPurchaseRequestPrefill, AiAssistantTransactionPrefill } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";

type DispatchAiAssistantActionParams = {
  action: AiAssistantAction | null;
  currentPath: string;
  navigate: (route: string) => void;
};

export function DispatchAiAssistantAction({
  action,
  currentPath,
  navigate,
}: DispatchAiAssistantActionParams) {
  if (!action) {
    return;
  }

  if (action.type === "module_command") {
    startNavigation(getModuleRoute(action.moduleCode), navigate);
    return;
  }

  if (action.type === "navigate") {
    startNavigation(action.route, navigate);
    return;
  }

  if (action.type === "open_form") {
    if (action.target === "purchase_request" && action.prefill) {
      SaveAiAssistantPurchaseRequestPrefill(action.prefill as AiAssistantPurchaseRequestPrefill);
    }

    if (action.target === "transaction" && action.moduleCode) {
      const prefill = action.prefill as AiAssistantTransactionPrefill | undefined;
      SaveAiAssistantTransactionPrefill(action.moduleCode, prefill);
      const params = new URLSearchParams({ assistant: "1", assistantRequest: String(Date.now()) });
      if (prefill?.sourceModuleCode && prefill.sourceReferenceNo) {
        params.set("assistantSourceCode", prefill.sourceModuleCode);
        params.set("assistantSourceNo", prefill.sourceReferenceNo);
      }
      startNavigation(`${getModuleRoute(action.moduleCode)}/add?${params}`, navigate);
      return;
    }

    startNavigation(action.route, navigate);
    return;
  }

  const route = getModuleRoute(action.moduleCode);

  SaveAiAssistantTermsMaintenancePendingAction(action);

  if (currentPath === route) {
    window.dispatchEvent(
      new CustomEvent(AiAssistantTermsMaintenanceActionEvent, {
        detail: action,
      }),
    );
    return;
  }

  startNavigation(route, navigate);
}

function startNavigation(route: string, navigate: (route: string) => void) {
  window.dispatchEvent(new Event(AiAssistantNavigationStartEvent));
  navigate(route);
}

