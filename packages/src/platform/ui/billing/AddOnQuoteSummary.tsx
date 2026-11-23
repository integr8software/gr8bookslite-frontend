import {
  FormatAddOnAmount,
  FormatAddOnNoChargeReason,
  FormatAddOnPaymentMethod,
  FormatAddOnPeriod,
} from "@gr8books/frontend/platform/data/billing/AddOnBillingData";
import type { AddOnCompanyQuote } from "@gr8books/frontend/platform/types/billing/AddOnBillingTypes";

/** Payment section shown inside the Add User / Add Branch form. Every add is paid before it is saved. */
export function AddOnQuoteSummary({
  isLoading,
  quotes,
}: {
  isLoading?: boolean;
  quotes: AddOnCompanyQuote[];
}) {
  const payers = quotes.filter((entry) => entry.quote.requiresPayment);
  const free = quotes.filter((entry) => !entry.quote.requiresPayment);

  if (quotes.length === 0 && !isLoading) {
    return null;
  }

  return (
    <section
      aria-label="Payment"
      className="grid gap-2 rounded-xl border border-skyblue/30 bg-skyblue/10 p-4 text-sm text-darknavy"
    >
      <h3 className="text-base font-semibold">Payment</h3>
      {payers.length > 0 ? (
        <p className="text-xs leading-5 text-darknavy/65">
          Payment is required before this is saved. You only pay for the rest of the current billing period, up to the next billing
          date, not the full price.
        </p>
      ) : null}
      {isLoading && quotes.length === 0 ? (
        <p className="text-xs text-darknavy/60">Calculating the prorated amount...</p>
      ) : payers.length > 0 ? (
        <ul className="grid gap-2">
          {payers.map(({ companyId, companyName, quote }) => (
            <li
              key={companyId}
              className="flex items-start justify-between gap-3 rounded-lg border border-darknavy/10 bg-white px-3 py-2.5"
            >
              <span className="min-w-0">
                <span className="block truncate font-semibold">{companyName}</span>
                <span className="block text-xs text-darknavy/60">{FormatAddOnPeriod(quote)}</span>
                <span className="block text-xs text-darknavy/60">{FormatAddOnPaymentMethod(quote)}</span>
              </span>
              <span className="shrink-0 text-base font-semibold">{FormatAddOnAmount(quote)}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {free.map(({ companyId, companyName, quote }) => (
        <p key={companyId} className="text-xs text-darknavy/60">
          No add-on charge for {companyName}: {FormatAddOnNoChargeReason(quote)}.
        </p>
      ))}
    </section>
  );
}
