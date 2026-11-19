import type { AddOnCheckoutDraft } from "@gr8books/frontend/platform/types/billing/AddOnBillingTypes";

const AddOnPendingCheckoutKey = "gr8booksneo:workspace:add-on:manual-checkout-draft";

export function SaveAddOnPendingCheckoutDraft(draft: AddOnCheckoutDraft) {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.setItem(AddOnPendingCheckoutKey, JSON.stringify(draft));
}

export function ReadAddOnPendingCheckoutDraft() {
  if (typeof window === "undefined") {
    return null;
  }

  const rawValue = window.sessionStorage.getItem(AddOnPendingCheckoutKey);

  if (!rawValue) {
    return null;
  }

  try {
    return JSON.parse(rawValue) as AddOnCheckoutDraft;
  } catch {
    return null;
  }
}

export function ClearAddOnPendingCheckoutDraft() {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.removeItem(AddOnPendingCheckoutKey);
}
