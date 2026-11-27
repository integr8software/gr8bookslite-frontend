"use client";

import Link from "next/link";
import { useState } from "react";
import { Layers } from "lucide-react";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";

export type ModuleTransactionTrackerTransaction = {
  documentNo: string;
  date?: string | null;
  status?: string | null;
  href?: string;
};

/**
 * Workflow step with several documents (for example a Sales Invoice or Collection Receipt that covers many
 * Delivery Receipts): a count button next to the step opens a popup that lists every document.
 */
export function ModuleTransactionTrackerTransactionsButton({
  label,
  transactions,
}: {
  label: string;
  transactions: ModuleTransactionTrackerTransaction[];
}) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonLabel = `View all ${transactions.length} ${label} transactions`;

  return (
    <>
      <ModuleTooltip title={buttonLabel}>
        <button
          type="button"
          aria-label={buttonLabel}
          className="flex h-7 shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 text-xs font-semibold text-darknavy hover:bg-skyblue/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/40"
          onClick={() => setIsOpen(true)}
        >
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          {transactions.length}
        </button>
      </ModuleTooltip>
      <AppDialog
        isOpen={isOpen}
        title={`${label} transactions`}
        description={`${transactions.length} ${label} transactions are linked in this workflow.`}
        iconTone={false}
        maxWidthClassName="max-w-lg"
        confirmLabel="Close"
        showCancel={false}
        onCancel={() => setIsOpen(false)}
        onConfirm={() => setIsOpen(false)}
        content={
          <div className="max-h-80 overflow-y-auto rounded-md border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-offwhite text-xs text-darknavy/70">
                <tr>
                  <th scope="col" className="px-3 py-2 font-semibold">{label} No.</th>
                  <th scope="col" className="px-3 py-2 font-semibold">Date</th>
                  <th scope="col" className="px-3 py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((transaction) => (
                  <tr key={transaction.documentNo} className="border-t border-slate-200">
                    <td className="px-3 py-2 font-semibold text-darknavy">
                      {transaction.href ? (
                        <Link href={transaction.href} className="text-skyblue underline-offset-2 hover:underline" onClick={() => setIsOpen(false)}>
                          {transaction.documentNo}
                        </Link>
                      ) : (
                        transaction.documentNo
                      )}
                    </td>
                    <td className="px-3 py-2 text-darknavy/80">{transaction.date ? transaction.date.slice(0, 10) : "-"}</td>
                    <td className="px-3 py-2 text-darknavy/80">{transaction.status || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        }
      />
    </>
  );
}
