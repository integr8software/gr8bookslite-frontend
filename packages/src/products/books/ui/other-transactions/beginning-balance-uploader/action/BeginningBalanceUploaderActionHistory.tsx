"use client";

import { useState } from "react";
import { History } from "lucide-react";
import { BeginningBalanceUploaderStatuses } from "@gr8books/frontend/products/books/constants/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderConstants";
import type { BeginningBalanceUploaderRecord } from "@gr8books/frontend/products/books/types/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderTypes";
import type { ModuleHistoryEntry } from "@gr8books/frontend/shared/types/module/ModuleHistoryTypes";
import { ModuleHistoryDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleHistoryDialog";

export function BeginningBalanceUploaderActionHistory({
  record,
}: {
  record?: BeginningBalanceUploaderRecord;
}) {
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
        description="Status changes and upload audit events."
        history={createBeginningBalanceHistory(record)}
        isOpen={isOpen}
        title="Beginning Balance History"
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}

function createBeginningBalanceHistory(
  record?: BeginningBalanceUploaderRecord,
): ModuleHistoryEntry<BeginningBalanceUploaderRecord["status"]>[] {
  if (!record) return [];

  const history: ModuleHistoryEntry<BeginningBalanceUploaderRecord["status"]>[] = [
    {
      action: "Created",
      actor: record.createdBy ?? "System User",
      createdAt: record.createdAt,
      description: `${record.transactionNumber} was prepared as Draft.`,
      id: `bb-history-${record.id}-created`,
      status: BeginningBalanceUploaderStatuses.Draft,
    },
  ];

  if (record.updatedAt !== record.createdAt || record.status !== BeginningBalanceUploaderStatuses.Draft) {
    history.push({
      action: record.status === BeginningBalanceUploaderStatuses.Posted ? "Posted" : "Updated",
      actor: record.updatedBy ?? "System User",
      createdAt: record.updatedAt,
      description: `${record.transactionNumber} is currently ${record.status}.`,
      id: `bb-history-${record.id}-updated`,
      status: record.status,
    });
  }

  return history;
}
