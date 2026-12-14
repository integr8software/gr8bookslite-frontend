import {
  FormatAddOnAmount,
  FormatAddOnPaymentMethod,
  FormatAddOnPeriod,
} from "@gr8books/frontend/platform/data/billing/AddOnBillingData";
import type { AddOnCompanyQuote, AddOnQuote } from "@gr8books/frontend/platform/types/billing/AddOnBillingTypes";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";

/** Confirmation dialog body: what will be deducted, and how, before anything is saved. */
export function AddOnPaymentNotice({ quotes }: { quotes: AddOnCompanyQuote[] }) {
  const chargedQuotes = quotes.filter(({ quote }) => !quote.unusedPaymentAttemptId);
  const totalInCents = chargedQuotes.reduce((total, { quote }) => total + quote.amountInCents, 0);
  const currency = quotes[0]?.quote.currency ?? "PHP";
  const usesCheckout = chargedQuotes.some(({ quote }) => !isSavedCardCharge(quote));

  return (
    <section
      aria-label="Payment summary"
      className="overflow-hidden rounded-lg border border-darknavy/10 bg-white text-left text-sm text-darknavy"
    >
      <header className="flex items-center justify-between gap-3 border-b border-darknavy/10 bg-offwhite px-3.5 py-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-darknavy/60">Payment summary</span>
        <span className="rounded-full bg-skyblue/10 px-2 py-0.5 text-[11px] font-semibold text-skyblue">Prorated</span>
      </header>
      <ul className="divide-y divide-darknavy/10">
        {quotes.map(({ companyId, companyName, quote }) => {
          const period = FormatAddOnPeriod(quote);

          return (
            <li key={companyId} className="flex items-start gap-3 px-3.5 py-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{companyName}</span>
                {period ? <span className="block text-xs text-darknavy/60">{period}</span> : null}
                <span className="block text-xs text-darknavy/60">{FormatAddOnPaymentMethod(quote)}</span>
              </span>
              <span className="shrink-0 text-base font-semibold">
                {quote.unusedPaymentAttemptId ? "Paid" : FormatAddOnAmount(quote)}
              </span>
            </li>
          );
        })}
      </ul>
      {quotes.length > 1 ? (
        <div className="flex items-center justify-between border-t border-darknavy/10 bg-offwhite px-3.5 py-2.5">
          <span className="font-semibold">Total due now</span>
          <span className="text-base font-semibold">{formatCurrency(totalInCents / 100, currency)}</span>
        </div>
      ) : null}
      <p className="border-t border-darknavy/10 px-3.5 py-2.5 text-xs leading-5 text-darknavy/60">
        {usesCheckout
          ? "You will be taken to PayMongo checkout. It is saved only after the payment is confirmed."
          : "It is saved only after the payment is confirmed."}
      </p>
    </section>
  );
}

function isSavedCardCharge(quote: AddOnQuote) {
  return quote.billingMode === "AUTO" && Boolean(quote.paymentMethod);
}
