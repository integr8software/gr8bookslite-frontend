"use client";

import Link from "next/link";
import {
  flexRender } from "@tanstack/react-table";
import { Landmark,
  Plus,
  Search } from "lucide-react";
import {
  RevolvingFundReplenishmentPaginationStorageKey,
  RevolvingFundReplenishmentAddLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import { useRevolvingFundReplenishmentOverviewPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/revolving-fund-replenishment/useRevolvingFundReplenishmentOverviewPage";
import { RevolvingFundReplenishmentRecordActions } from "@gr8books/frontend/products/books/ui/cash-disbursements/revolving-fund-replenishment/overview/RevolvingFundReplenishmentRecordActions";
import { renderRevolvingFundReplenishmentTableCell } from "@gr8books/frontend/products/books/ui/cash-disbursements/revolving-fund-replenishment/overview/RevolvingFundReplenishmentTableCell";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { getColumnMetaClassName, joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { RevolvingFundReplenishmentTableToolbar } from "@gr8books/frontend/products/books/ui/cash-disbursements/revolving-fund-replenishment/overview/RevolvingFundReplenishmentTableToolbar";

export function RevolvingFundReplenishmentOverviewPage() {
  const page = useRevolvingFundReplenishmentOverviewPage();
  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        title="Revolving Fund Replenishment"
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
            href={RevolvingFundReplenishmentAddLink}
            className={moduleHeaderActionClassNames.primary}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Start New Revolving Fund Replenishment
          </Link>
        }
      />
      <ModuleStatisticCards compact columns="six" isLoading={page.isLoading} items={page.statisticCards} />
      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm" data-spotlight-id="maintenance-table">
        <ModuleTable
          variant="embedded"
          density="compact"
          emptyDescription="Try another replenishment no., remarks, date range, amount range, or status."
          emptyTitle="No Revolving Fund Replenishments Found"
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          isLoading={page.isLoading}
          lastSyncedAt={page.lastSyncedAt}
          paginationLabel="entries"
          paginationStorageKey={RevolvingFundReplenishmentPaginationStorageKey}
          table={page.table}
          tableTitle="Revolving Fund Replenishment Transactions"
          toolbar={
            <RevolvingFundReplenishmentTableToolbar onRefresh={page.refreshRecords} page={page} />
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
                  {renderRevolvingFundReplenishmentTableCell(cell.column.id, row.original, () => (
                    <RevolvingFundReplenishmentRecordActions hasApprovalSetup={page.hasApprovalSetup} record={row.original} onDeleteRecord={page.onDeleteRecord} onUpdateStatus={page.updateStatus} />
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
