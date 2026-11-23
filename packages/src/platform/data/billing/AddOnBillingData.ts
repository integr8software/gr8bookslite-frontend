import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import type { AddOnPurpose, AddOnQuote } from "@gr8books/frontend/platform/types/billing/AddOnBillingTypes";

const ShortDateOptions: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };

export function FormatAddOnAmount(quote: AddOnQuote) {
  return formatCurrency(quote.amountInCents / 100, quote.currency);
}

/** e.g. "Nov 17 – Nov 25 · 8 of 31 days" */
export function FormatAddOnPeriod(quote: AddOnQuote) {
  if (!quote.periodStartAt || !quote.periodEndAt) {
    return "";
  }

  const end = new Date(quote.periodEndAt).toLocaleDateString("en-PH", ShortDateOptions);
  const start = new Date().toLocaleDateString("en-PH", ShortDateOptions);

  return `${start} – ${end} · ${quote.daysRemaining} of ${quote.daysInPeriod} days`;
}

export function GetAddOnPlanName(purpose: AddOnPurpose) {
  if (purpose === "ADDITIONAL_USER") return "Additional user (prorated)";

  return purpose === "ADDITIONAL_SATELLITE" ? "Additional satellite (prorated)" : "Additional branch (prorated)";
}

/** How an add-on will be paid, e.g. "Visa •••• 4242 will be charged". */
export function FormatAddOnPaymentMethod(quote: AddOnQuote) {
  if (quote.unusedPaymentAttemptId) {
    return "Your earlier payment for this will be used. You will not be charged again.";
  }

  return quote.billingMode === "AUTO" && quote.paymentMethod
    ? `${quote.paymentMethod.brand ?? "Card"} •••• ${quote.paymentMethod.last4 ?? "----"} will be charged`
    : "Pay through PayMongo checkout (card, GCash, Maya, ...)";
}

/** Confirmation wording: says plainly whether the card is deducted or PayMongo checkout opens. */
export function FormatAddOnPaymentNotice(quote: AddOnQuote) {
  const amount = FormatAddOnAmount(quote);

  if (quote.unusedPaymentAttemptId) {
    return "your earlier payment will be used. You will not be charged again.";
  }

  return quote.billingMode === "AUTO" && quote.paymentMethod
    ? `${amount} will be deducted from your ${quote.paymentMethod.brand ?? "saved card"} •••• ${quote.paymentMethod.last4 ?? "----"}.`
    : `you will be taken to PayMongo checkout to pay ${amount} before it is saved.`;
}

export function FormatAddOnNoChargeReason(quote: AddOnQuote) {
  return quote.noChargeReason === "NO_ACTIVE_SUBSCRIPTION"
    ? "its subscription is not active or has no billing date"
    : "the add-on price is ₱0 (set it in Super Admin Add-Ons)";
}
