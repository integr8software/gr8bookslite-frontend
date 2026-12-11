"use client";

import Link from "next/link";
import { Plus, ReceiptText, Search, Settings } from "lucide-react";
import {
  CashVoucherPaginationStorageKey,
  CashVoucherStatuses,
  CashVoucherAddLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import { canApproveCashVoucherStatus, canCancelCashVoucherStatus, canDisapproveCashVoucherStatus, canUpdateCashVoucherStatus } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherActionData";
import {
  useCashVoucherPreviewTable,
  useCashVoucherStore,
} from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucher";
import type {
  CashVoucherPreviewRow,
  CashVoucherStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";
import { CashVoucherRecordActions } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/overview/CashVoucherRecordActions";
import { renderCashVoucherTableCell } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/overview/CashVoucherTableCell";
import { CashVoucherTableToolbar } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/overview/CashVoucherTableToolbar";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { getColumnMetaClassName, joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { useCashVoucherSettingsAccess } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucherSettingsAccess";
import { CashVoucherSettingsHref } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherSettingsConstants";

export function CashVoucherOverviewPage() {
  const hasApprovalSetup = useHasActiveApprovalWorkflow("CV");
  const settingsAccess = useCashVoucherSettingsAccess();
  const previewRows = useCashVoucherStore((state) => state.previewRows);
  const isLoading = useCashVoucherStore((state) => state.isLoading);
  const lastSyncedAt = useCashVoucherStore((state) => state.lastSyncedAt);
  const refreshRecords = useCashVoucherStore((state) => state.refreshRecords);
  const updateTransaction = useCashVoucherStore((state) => state.updateTransaction);
  const updateVoucher = useCashVoucherStore((state) => state.updateVoucher);
  const deleteVoucher = useCashVoucherStore((state) => state.deleteVoucher);
  const previewTable = useCashVoucherPreviewTable(previewRows);

  function updatePreviewRowStatus(row: CashVoucherPreviewRow, status: CashVoucherStatus, reason?: string) {
    const currentStatus = row.voucher?.status ?? row.transaction.status;

    if (!canUpdatePreviewRowStatus(currentStatus, status)) {
      return;
    }

    const updatedAt = new Date().toISOString();

    if (row.voucher) {
      updateVoucher(
        {
          ...row.voucher,
          status,
          updatedBy: "Current User",
          updatedAt,
        },
        reason,
      );
      return;
    }

    updateTransaction(
      {
        ...row.transaction,
        status,
        updatedBy: "Current User",
        updatedAt,
      },
      reason,
    );
  }

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Cash Voucher"
        description="Search source transactions, preview linked vouchers, and create or update voucher entries."
        eyebrow={
          <>
            <ReceiptText className="h-3.5 w-3.5" aria-hidden="true" />
            Cash disbursement
          </>
        }
        actions={
          <>
            {settingsAccess.canManage && (
              <Link href={CashVoucherSettingsHref} className={moduleHeaderActionClassNames.secondary}>
                <Settings className="h-4 w-4" aria-hidden="true" />
                Settings
              </Link>
            )}
            <Link
              href={CashVoucherAddLink}
              className={moduleHeaderActionClassNames.primary}
              data-spotlight-id="maintenance-create-record"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Start New Cash Voucher
            </Link>
          </>
        }
      />

      <ModuleStatisticCards compact columns="six" isLoading={isLoading} items={previewTable.statisticCards} />

      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm" data-spotlight-id="maintenance-table">
        <ModuleTable
          variant="embedded"
          density="compact"
          emptyDescription="Try another Voucher No., remarks, date range, amount range, or status."
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          emptyTitle="No Cash Voucher Transaction Found"
          minWidthClassName="min-w-full"
          paginationLabel="entries"
          paginationStorageKey={CashVoucherPaginationStorageKey}
          isLoading={isLoading}
          lastSyncedAt={lastSyncedAt}
          table={previewTable.table}
          tableTitle="Cash Voucher Entries"
          toolbar={<CashVoucherTableToolbar onRefresh={refreshRecords} previewTable={previewTable} />}
          useColumnSizing
          renderRow={(row) => (
            <tr key={row.id} className="module-table-row border-b border-darknavy/8 text-darknavy last:border-b-0">
              {row.getVisibleCells().map((cell) => (
                <td
                  key={cell.id}
                  className={joinClasses("px-4 py-4 align-middle text-sm text-darknavy", getColumnMetaClassName(cell.column.columnDef.meta))}
                >
                  {renderCashVoucherTableCell(cell.column.id, row.original, () => (
                    <CashVoucherRecordActions
                      hasApprovalSetup={hasApprovalSetup}
                      row={row.original}
                      onUpdateStatus={updatePreviewRowStatus}
                      onDeleteRecord={(rowToDelete) => {
                        const targetId = rowToDelete.voucher?.id ?? rowToDelete.transaction.id;
                        if (targetId) {
                          deleteVoucher(targetId);
                        }
                      }}
                    />
                  ))}
                </td>
              ))}
            </tr>
          )}
        />
      </div>
    </section>
  );
}

function canUpdatePreviewRowStatus(currentStatus: CashVoucherStatus, nextStatus: CashVoucherStatus) {
  return canUpdateCashVoucherStatus(currentStatus, nextStatus);
}
