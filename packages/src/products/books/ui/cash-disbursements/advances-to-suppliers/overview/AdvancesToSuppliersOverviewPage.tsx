"use client";

import Link from "next/link";
import { flexRender } from "@tanstack/react-table";
import { Landmark, Plus, Search } from "lucide-react";
import {
  AdvancesToSuppliersAddLink,
  AdvancesToSuppliersPaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersConstants";
import { useAdvancesToSuppliersOverviewPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/advances-to-suppliers/useAdvancesToSuppliersOverviewPage";
import { AdvancesToSuppliersRecordActions } from "@gr8books/frontend/products/books/ui/cash-disbursements/advances-to-suppliers/overview/AdvancesToSuppliersRecordActions";
import { renderAdvancesToSuppliersTableCell } from "@gr8books/frontend/products/books/ui/cash-disbursements/advances-to-suppliers/overview/AdvancesToSuppliersTableCell";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { getColumnMetaClassName, joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { AdvancesToSuppliersTableToolbar } from "@gr8books/frontend/products/books/ui/cash-disbursements/advances-to-suppliers/overview/AdvancesToSuppliersTableToolbar";

export function AdvancesToSuppliersOverviewPage() {
  const page = useAdvancesToSuppliersOverviewPage();
  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        title="Advances to Suppliers"
        titleAs="h1"
        description="Manage supplier advances, purchase-order references, and approval status."
        eyebrow={
          <>
            <Landmark className="h-3.5 w-3.5" aria-hidden="true" />
            Cash disbursement
          </>
        }
        actions={
          <Link
            data-spotlight-id="maintenance-create-record"
            href={AdvancesToSuppliersAddLink}
            className={moduleHeaderActionClassNames.primary}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Start New Advances to Suppliers
          </Link>
        }
      />
      <ModuleStatisticCards compact columns="six" isLoading={page.isLoading} items={page.statisticCards} />
      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm" data-spotlight-id="maintenance-table">
        <ModuleTable
          variant="embedded"
          density="compact"
          emptyDescription="Adjust the filters or start a new supplier advance."
          emptyTitle="No Advances to Suppliers Found"
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          isLoading={page.isLoading}
          lastSyncedAt={page.lastSyncedAt}
          paginationLabel="records"
          paginationStorageKey={AdvancesToSuppliersPaginationStorageKey}
          table={page.table}
          tableTitle="Advances to Suppliers Transactions"
          toolbar={
            <AdvancesToSuppliersTableToolbar onRefresh={page.refreshRecords} page={page} />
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
                  {renderAdvancesToSuppliersTableCell(cell.column.id, row.original, () => (
                    <AdvancesToSuppliersRecordActions
                      hasApprovalSetup={page.hasApprovalSetup}
                      record={row.original}
                      onUpdateStatus={page.updateStatus}
                      onDeleteRecord={page.deleteRecord}
                    />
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
