"use client";

import { useEffect } from "react";
import toast from "react-hot-toast";
import { AiAssistantPaymentTermsActionEvent } from "@gr8books/frontend/shared/constants/ai-assistant/AiAssistantConstants";
import {
  ClearAiAssistantPaymentTermsPendingAction,
  LoadAiAssistantPaymentTermsPendingAction,
} from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantData";
import type { usePaymentTermsListPage } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-terms/usePaymentTermsListPage";
import type { AiAssistantPaymentTermsAction } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";
import type {
  PaymentTerms,
  PaymentTermsDrawerState,
  PaymentTermsFormValues,
} from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";

type UsePaymentTermsAssistantActionsParams = {
  closeDrawer: () => void;
  openDrawer: (state: PaymentTermsDrawerState) => void;
  page: ReturnType<typeof usePaymentTermsListPage>;
};

export function usePaymentTermsAssistantActions({ closeDrawer, openDrawer, page }: UsePaymentTermsAssistantActionsParams) {
  useEffect(() => {
    function handleAssistantAction(action: AiAssistantPaymentTermsAction) {
      return ApplyPaymentTermsAssistantAction({
        action,
        closeDrawer,
        openDrawer,
        page,
      });
    }

    const pendingAction = LoadAiAssistantPaymentTermsPendingAction();

    if (pendingAction && handleAssistantAction(pendingAction)) {
      ClearAiAssistantPaymentTermsPendingAction();
    }

    function handleEvent(event: Event) {
      const action = (event as CustomEvent<AiAssistantPaymentTermsAction>).detail;

      if (action?.type !== "payment_terms") {
        return;
      }

      if (handleAssistantAction(action)) {
        ClearAiAssistantPaymentTermsPendingAction();
      }
    }

    window.addEventListener(AiAssistantPaymentTermsActionEvent, handleEvent);

    return () => {
      window.removeEventListener(AiAssistantPaymentTermsActionEvent, handleEvent);
    };
  }, [closeDrawer, openDrawer, page]);
}

function ApplyPaymentTermsAssistantAction({
  action,
  closeDrawer,
  openDrawer,
  page,
}: UsePaymentTermsAssistantActionsParams & {
  action: AiAssistantPaymentTermsAction;
}) {
  if (page.isLoading) {
    return false;
  }

  if (!page.permissions.canView) {
    toast.error("You do not have access to view terms.");
    return true;
  }

  if (action.command === "open") {
    closeDrawer();
    return true;
  }

  if (action.command === "search") {
    page.setQuery(action.query ?? "");
    page.setDatemodeFilter("All");
    return true;
  }

  if (action.command === "filter_status") {
    page.setStatusFilter(action.status ?? "Active");
    page.setDatemodeFilter("All");
    return true;
  }

  if (action.command === "prepare_add") {
    if (!page.permissions.canCreate) {
      toast.error("You do not have access to create terms.");
      return true;
    }

    openDrawer({
      initialValues: CreateAssistantTermInitialValues(action),
      mode: "add",
    });
    return true;
  }

  if (action.command === "preview_edit") {
    if (!page.permissions.canUpdate) {
      toast.error("You do not have access to edit terms.");
      return true;
    }

    const matchingTerms = FindAssistantTargetTerms(page.terms, action.targetTermName);

    if (matchingTerms.length === 1) {
      openDrawer({ mode: "edit", term: matchingTerms[0] });
      return true;
    }

    if (matchingTerms.length > 1) {
      toast("Please choose a more specific term to edit.");
      return true;
    }

    toast("Please choose which term you want to edit.");
  }

  return true;
}

function CreateAssistantTermInitialValues(action: AiAssistantPaymentTermsAction): PaymentTermsFormValues {
  return {
    name: action.prefill?.name ?? "",
    termType: "CREDIT",
    description: action.prefill?.description ?? "",
    datemode: action.prefill?.datemode ?? "Month",
    period: action.prefill?.period ?? "",
    status: action.prefill?.status ?? "Active",
    downpayment: "",
    downpaymentType: "PERCENTAGE",
  };
}

function FindAssistantTargetTerms(terms: PaymentTerms[], targetTermName?: string) {
  const normalizedTargetTermName = targetTermName?.trim().toLowerCase();

  if (!normalizedTargetTermName) {
    return [];
  }

  const exactMatches = terms.filter((term) => term.name.trim().toLowerCase() === normalizedTargetTermName);

  return exactMatches.length > 0 ? exactMatches : terms.filter((term) => term.name.trim().toLowerCase().includes(normalizedTargetTermName));
}
