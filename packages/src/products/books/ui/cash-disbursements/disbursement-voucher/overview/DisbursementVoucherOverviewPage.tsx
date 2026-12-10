"use client";

import Link from "next/link";
import { Plus, ReceiptText, Search } from "lucide-react";
import {
  DisbursementVoucherTablePaginationStorageKey,
  DisbursementVoucherStatuses,
  canApproveDisbursementVoucherStatus,
  canCancelDisbursementVoucherStatus,
  canDisapproveDisbursementVoucherStatus,
  DisbursementVoucherAddLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";
import { canUpdateDisbursementVoucherStatus } from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherActionData";
import {
  useDisbursementVoucherPreviewTable,
  useDisbursementVoucherStore,
} from "@gr8books/frontend/products/books/hooks/cash-disbursements/disbursement-voucher/useDisbursementVoucher";
import type {
  DisbursementVoucherPreviewRow,
  DisbursementVoucherStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";
import { DisbursementVoucherRecordActions } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/overview/DisbursementVoucherRecordActions";
import { renderDisbursementVoucherTableCell } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/overview/DisbursementVoucherTableCell";
import { DisbursementVoucherTableToolbar } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/overview/DisbursementVoucherTableToolbar";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { getColumnMetaClassName, joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";

export function DisbursementVoucherOverviewPage() {
  const hasApprovalSetup = useHasActiveApprovalWorkflow("DV");
  const previewRows = useDisbursementVoucherStore((state) => state.previewRows);
  const isLoading = useDisbursementVoucherStore((state) => state.isLoading);
  const lastSyncedAt = useDisbursementVoucherStore((state) => state.lastSyncedAt);
  const refreshRecords = useDisbursementVoucherStore((state) => state.refreshRecords);
  const updateTransaction = useDisbursementVoucherStore((state) => state.updateTransaction);
  const updateVoucher = useDisbursementVoucherStore((state) => state.updateVoucher);
  const deleteVoucher = useDisbursementVoucherStore((state) => state.deleteVoucher);
  const previewTable = useDisbursementVoucherPreviewTable(previewRows);

  function updatePreviewRowStatus(row: DisbursementVoucherPreviewRow, status: DisbursementVoucherStatus, reason?: string) {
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
        title="Disbursement Voucher"
        description="Search source transactions, preview linked vouchers, and create or update voucher entries."
        eyebrow={
          <>
            <ReceiptText className="h-3.5 w-3.5" aria-hidden="true" />
            Cash disbursement
          </>
        }
        actions={
          <Link
            href={DisbursementVoucherAddLink}
            className={moduleHeaderActionClassNames.primary}
            data-spotlight-id="maintenance-create-record"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Start New Disbursement Voucher
          </Link>
        }
      />

      <ModuleStatisticCards compact columns="six" isLoading={isLoading} items={previewTable.statisticCards} />

      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm" data-spotlight-id="maintenance-table">
        <ModuleTable
          variant="embedded"
          density="compact"
          emptyDescription="Try another Voucher No., remarks, date range, amount range, or status."
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          emptyTitle="No Disbursement Voucher Transaction Found."
          minWidthClassName="min-w-full"
          paginationLabel="entries"
          paginationStorageKey={DisbursementVoucherTablePaginationStorageKey}
          isLoading={isLoading}
          lastSyncedAt={lastSyncedAt}
          table={previewTable.table}
          tableTitle="Disbursement Vouchers"
          toolbar={<DisbursementVoucherTableToolbar onRefresh={refreshRecords} previewTable={previewTable} />}
          useColumnSizing
          renderRow={(row) => (
            <tr key={row.id} className="module-table-row border-b border-darknavy/8 text-darknavy last:border-b-0">
              {row.getVisibleCells().map((cell) => (
                <td
                  key={cell.id}
                  className={joinClasses("px-3 py-2 align-middle text-sm text-darknavy", getColumnMetaClassName(cell.column.columnDef.meta))}
                >
                  {renderDisbursementVoucherTableCell(cell.column.id, row.original, () => (
                    <DisbursementVoucherRecordActions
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

function canUpdatePreviewRowStatus(currentStatus: DisbursementVoucherStatus, nextStatus: DisbursementVoucherStatus) {
  return canUpdateDisbursementVoucherStatus(currentStatus, nextStatus);
}
