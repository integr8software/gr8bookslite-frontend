import type { PaymentTerms } from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";

export function formatTermDuration(term: Pick<PaymentTerms, "datemode" | "period">) {
  const period = Number(term.period);

  if (Number.isFinite(period) && period === 0) {
    return "Immediate";
  }

  return `${term.period} ${term.datemode.toLowerCase()}${term.period === "1" ? "" : "s"}`;
}
