"use client";

import Link from "next/link";
import {
  flexRender } from "@tanstack/react-table";
import { Landmark,
  Plus,
  Search } from "lucide-react";
import {
  PettyCashReplenishmentPaginationStorageKey,
  PettyCashReplenishmentAddLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { usePettyCashReplenishmentOverviewPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/petty-cash-replenishment/usePettyCashReplenishmentOverviewPage";
import { PettyCashReplenishmentRecordActions } from "@gr8books/frontend/products/books/ui/cash-disbursements/petty-cash-replenishment/overview/PettyCashReplenishmentRecordActions";
import { renderPettyCashReplenishmentTableCell } from "@gr8books/frontend/products/books/ui/cash-disbursements/petty-cash-replenishment/overview/PettyCashReplenishmentTableCell";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { getColumnMetaClassName, joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { PettyCashReplenishmentTableToolbar } from "@gr8books/frontend/products/books/ui/cash-disbursements/petty-cash-replenishment/overview/PettyCashReplenishmentTableToolbar";

export function PettyCashReplenishmentOverviewPage() {
  const page = usePettyCashReplenishmentOverviewPage();
  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        title="Petty Cash Replenishment"
        titleAs="h1"
        description="Manage replenishment requests, supporting entries, and approval status."
        eyebrow={
          <>
            <Landmark className="h-3.5 w-3.5" aria-hidden="true" />
            Cash disbursement
          </>
        }
        actions={
          <Link
            data-spotlight-id="maintenance-create-record"
            href={PettyCashReplenishmentAddLink}
            className={moduleHeaderActionClassNames.primary}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Start New Petty Cash Replenishment
          </Link>
        }
      />
      <ModuleStatisticCards compact columns="six" isLoading={page.isLoading} items={page.statisticCards} />
      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm" data-spotlight-id="maintenance-table">
        <ModuleTable
          variant="embedded"
          density="compact"
          emptyDescription="Try another replenishment no., remarks, date range, amount range, or status."
          emptyTitle="No Petty Cash Replenishments Found"
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          isLoading={page.isLoading}
          lastSyncedAt={page.lastSyncedAt}
          paginationLabel="entries"
          paginationStorageKey={PettyCashReplenishmentPaginationStorageKey}
          table={page.table}
          tableTitle="Petty Cash Replenishment Transactions"
          toolbar={
            <PettyCashReplenishmentTableToolbar onRefresh={page.refreshRecords} page={page} />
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
                  {renderPettyCashReplenishmentTableCell(cell.column.id, row.original, () => (
                    <PettyCashReplenishmentRecordActions hasApprovalSetup={page.hasApprovalSetup} record={row.original} onDeleteRecord={page.onDeleteRecord} onUpdateStatus={page.updateStatus} />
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
