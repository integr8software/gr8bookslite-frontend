import { FormatAddOnPaymentNotice } from "@gr8books/frontend/platform/data/billing/AddOnBillingData";
import type { AddOnCompanyQuote } from "@gr8books/frontend/platform/types/billing/AddOnBillingTypes";

/** Confirmation dialog body: what will be deducted, and how, before anything is saved. */
export function AddOnPaymentNotice({ quotes }: { quotes: AddOnCompanyQuote[] }) {
  return (
    <ul className="grid gap-2 rounded-lg border border-skyblue/30 bg-skyblue/10 p-3 text-sm text-darknavy">
      {quotes.map(({ companyId, companyName, quote }) => (
        <li key={companyId}>
          <span className="font-semibold">{companyName}:</span> {FormatAddOnPaymentNotice(quote)}
        </li>
      ))}
    </ul>
  );
}
