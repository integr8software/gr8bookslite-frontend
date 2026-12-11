"use client";

import { useState } from "react";
import { History } from "lucide-react";
import { PettyCashVoucherStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-voucher/PettyCashVoucherConstants";
import type { PettyCashVoucherRecord } from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-voucher/PettyCashVoucherTypes";
import type { ModuleHistoryEntry } from "@gr8books/frontend/shared/types/module/ModuleHistoryTypes";
import { ModuleHistoryDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleHistoryDialog";

export function PettyCashVoucherActionHistory({ record }: { record?: PettyCashVoucherRecord }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        disabled={!record}
        onClick={() => setIsOpen(true)}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-darknavy/10 bg-white px-4 text-sm font-semibold text-darknavy/70 shadow-sm shadow-darknavy/5 transition hover:bg-skyblue/10 hover:text-darknavy focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-skyblue/20 disabled:cursor-not-allowed disabled:opacity-45"
      >
        <History className="h-4 w-4" aria-hidden="true" />
        History
      </button>
      <ModuleHistoryDialog
        description="Status changes and major petty cash voucher events."
        history={createPettyCashVoucherHistory(record)}
        isOpen={isOpen}
        title="Petty Cash Voucher History"
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}

function createPettyCashVoucherHistory(record?: PettyCashVoucherRecord): ModuleHistoryEntry<PettyCashVoucherRecord["status"]>[] {
  if (!record) return [];
  const history: ModuleHistoryEntry<PettyCashVoucherRecord["status"]>[] = [
    {
      action: "Created",
      actor: record.createdBy,
      createdAt: record.createdAt,
      description: `${record.transactionNo} was created.`,
      id: `pcf-history-${record.id}-created`,
      status: PettyCashVoucherStatuses.Draft,
    },
  ];
  if (record.updatedAt !== record.createdAt || record.status !== PettyCashVoucherStatuses.Draft) {
    history.push({
      action: "Updated",
      actor: record.updatedBy,
      createdAt: record.updatedAt,
      description: `${record.transactionNo} is currently ${record.status}.`,
      id: `pcf-history-${record.id}-updated`,
      status: record.status,
    });
  }
  return history;
}
