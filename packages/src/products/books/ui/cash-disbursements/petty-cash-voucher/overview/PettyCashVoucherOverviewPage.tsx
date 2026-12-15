"use client";

import Link from "next/link";
import {
  flexRender } from "@tanstack/react-table";
import { Home,
  Plus,
  Search } from "lucide-react";
import {
  PettyCashVoucherPaginationStorageKey,
  PettyCashVoucherAddLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-voucher/PettyCashVoucherConstants";
import { usePettyCashVoucherOverviewPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/petty-cash-voucher/usePettyCashVoucherOverviewPage";
import { PettyCashVoucherRecordActions } from "@gr8books/frontend/products/books/ui/cash-disbursements/petty-cash-voucher/overview/PettyCashVoucherRecordActions";
import { renderPettyCashVoucherTableCell } from "@gr8books/frontend/products/books/ui/cash-disbursements/petty-cash-voucher/overview/PettyCashVoucherTableCell";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { getColumnMetaClassName, joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { PettyCashVoucherTableToolbar } from "@gr8books/frontend/products/books/ui/cash-disbursements/petty-cash-voucher/overview/PettyCashVoucherTableToolbar";

export function PettyCashVoucherOverviewPage() {
  const page = usePettyCashVoucherOverviewPage();
  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        title="Petty Cash Voucher"
        titleAs="h1"
        description="Manage petty cash voucher parties, balances, detailed transactions, and accounting entries."
        eyebrow={
          <>
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            Cash disbursement
          </>
        }
        actions={
          <Link
            data-spotlight-id="maintenance-create-record"
            href={PettyCashVoucherAddLink}
            className={moduleHeaderActionClassNames.primary}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Start New Petty Cash Voucher
          </Link>
        }
      />
      <ModuleStatisticCards compact columns="six" isLoading={page.isLoading} items={page.statisticCards} />
      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm" data-spotlight-id="maintenance-table">
        <ModuleTable
          variant="embedded"
          density="compact"
          emptyDescription="Try another voucher no., remarks, date range, amount range, or status."
          emptyTitle="No Petty Cash Voucher Transactions Found"
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          isLoading={page.isLoading}
          lastSyncedAt={page.lastSyncedAt}
          paginationLabel="entries"
          paginationStorageKey={PettyCashVoucherPaginationStorageKey}
          table={page.table}
          tableTitle="Petty Cash Voucher Transactions"
          toolbar={
            <PettyCashVoucherTableToolbar onRefresh={page.refreshRecords} page={page} />
          }
          useColumnSizing
          renderRow={(row) => (
            <tr key={row.id} className="module-table-row border-b border-darknavy/8 text-darknavy last:border-b-0">
              {row.getVisibleCells().map((cell) => (
                <td
                  key={cell.id}
                  className={joinClasses(
                    "px-4 py-4 align-middle text-sm text-darknavy",
                    getColumnMetaClassName(cell.column.columnDef.meta),
                  )}
                >
                  {renderPettyCashVoucherTableCell(cell.column.id, row.original, () => (
                    <PettyCashVoucherRecordActions hasApprovalSetup={page.hasApprovalSetup} record={row.original} onDeleteRecord={page.onDeleteRecord} onUpdateStatus={page.updateStatus} />
                  )) ?? flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          )}
        />
      </div>
    </section>
  );
}
