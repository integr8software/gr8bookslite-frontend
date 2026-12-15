"use client";

import Link from "next/link";
import { flexRender } from "@tanstack/react-table";
import { Home, Plus, Search } from "lucide-react";
import {
  RequestForPaymentPaginationStorageKey,
  RequestForPaymentAddLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/request-for-payment/RequestForPaymentConstants";
import { useRequestForPaymentOverviewPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/request-for-payment/useRequestForPaymentOverviewPage";
import { RequestForPaymentRecordActions } from "@gr8books/frontend/products/books/ui/cash-disbursements/request-for-payment/overview/RequestForPaymentRecordActions";
import { renderRequestForPaymentTableCell } from "@gr8books/frontend/products/books/ui/cash-disbursements/request-for-payment/overview/RequestForPaymentTableCell";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { getColumnMetaClassName, joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { RequestForPaymentTableToolbar } from "@gr8books/frontend/products/books/ui/cash-disbursements/request-for-payment/overview/RequestForPaymentTableToolbar";

export function RequestForPaymentOverviewPage() {
  const page = useRequestForPaymentOverviewPage();

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        title="Request for Payment"
        titleAs="h1"
        description="Manage payment requisitions, multi-item disbursements, and approval tracking."
        eyebrow={
          <>
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            Cash disbursement
          </>
        }
        actions={
          <Link
            data-spotlight-id="maintenance-create-record"
            href={RequestForPaymentAddLink}
            className={moduleHeaderActionClassNames.primary}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create Request for Payment
          </Link>
        }
      />

      <ModuleStatisticCards compact columns="six" items={page.statisticCards} />

      <div
        className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm"
        data-spotlight-id="maintenance-table"
      >
        <ModuleTable
          variant="embedded"
          density="compact"
          emptyDescription="Adjust the filters or create a new payment request."
          emptyTitle="No Payment Request Transactions Found"
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          lastSyncedAt={page.lastSyncedAt}
          paginationLabel="entries"
          paginationStorageKey={RequestForPaymentPaginationStorageKey}
          table={page.table}
          tableTitle="Request for Payment Transactions"
          toolbar={<RequestForPaymentTableToolbar onRefresh={page.refreshRecords} page={page} />}
          minWidthClassName="min-w-0"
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
                  {renderRequestForPaymentTableCell(cell.column.id, row.original, () => (
                    <RequestForPaymentRecordActions
                      hasApprovalSetup={page.hasApprovalSetup}
                      record={row.original}
                      onDeleteRecord={page.handleDeleteRecord}
                      onUpdateStatus={page.handleUpdateStatus}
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
