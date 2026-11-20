"use client";

import Link from "next/link";
import { flexRender } from "@tanstack/react-table";
import { ListPlus, Plus, ReceiptText, Search, Settings } from "lucide-react";
import {
  CashAdvanceTablePaginationStorageKey,
  CashAdvanceAddLink,
  CashAdvanceQuickEntryLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { getTransactionOverviewTableMinWidthClassName } from "@gr8books/frontend/shared/constants/module/TransactionOverviewConstants";
import {
  useCashAdvanceStore,
  useCashAdvanceTable,
} from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvance";
import { CashAdvanceRecordActions } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/overview/CashAdvanceRecordActions";
import { CashAdvanceTableToolbar } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/overview/CashAdvanceTableToolbar";
import { renderCashAdvanceTableCell } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-advance/overview/CashAdvanceTableCell";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { getColumnMetaClassName, joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useCashAdvanceSettingsAccess } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceSettingsAccess";
import { CashAdvanceSettingsHref } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceSettingsConstants";

export function CashAdvanceOverviewPage() {
  const hasApprovalSetup = useHasActiveApprovalWorkflow("CA");
  const settingsAccess = useCashAdvanceSettingsAccess();
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const { deleteEntry, entries, isLoading, lastSyncedAt, refreshRecords, updateEntryStatus } = useCashAdvanceStore();
  const tableState = useCashAdvanceTable(entries);

  return (
    <section className="grid gap-3">
      <ModuleHeader
        variant="panel"
        title="Cash Advance"
        titleAs="h1"
        description="Search Cash Advance records and open add, view, or edit forms."
        eyebrow={
          <>
            <ReceiptText className="h-3.5 w-3.5" aria-hidden="true" />
            Cash disbursement
          </>
        }
        actions={
          <>
            {settingsAccess.canManage && (
              <ModuleTooltip title="Cash Advance Settings">
                <Link
                  href={activeBranchId ? `${CashAdvanceSettingsHref}?branchUnitId=${activeBranchId}` : CashAdvanceSettingsHref}
                  className={moduleHeaderActionClassNames.secondary}
                  aria-label="Cash Advance Settings"
                >
                  <Settings className="h-4 w-4" aria-hidden="true" />
                </Link>
              </ModuleTooltip>
            )}
            <Link href={CashAdvanceQuickEntryLink} className={moduleHeaderActionClassNames.secondary}>
              <ListPlus className="h-4 w-4" aria-hidden="true" />
              Quick Entry
            </Link>
            <Link
              data-spotlight-id="maintenance-create-record"
              href={CashAdvanceAddLink}
              className={moduleHeaderActionClassNames.primary}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Start New Cash Advance
            </Link>
          </>
        }
      />

      <ModuleStatisticCards compact columns="six" isLoading={isLoading} items={tableState.statisticCards} />

      <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm" data-spotlight-id="maintenance-table">
        <ModuleTable
          variant="embedded"
          density="compact"
          emptyDescription="Try another cash advance no., remarks, date range, amount range, or status."
          emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
          emptyTitle="No Cash Advance Transaction Found"
          minWidthClassName={getTransactionOverviewTableMinWidthClassName(tableState.table.getVisibleLeafColumns().length)}
          paginationLabel="entries"
          paginationStorageKey={CashAdvanceTablePaginationStorageKey}
          isLoading={isLoading}
          lastSyncedAt={lastSyncedAt}
          table={tableState.table}
          tableTitle="Cash Advances"
          useColumnSizing
          toolbar={<CashAdvanceTableToolbar onRefresh={refreshRecords} tableState={tableState} />}
          renderRow={(row) => (
            <tr key={row.id} className="module-table-row border-b border-darknavy/8 text-darknavy last:border-b-0">
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className={joinClasses("px-4 py-4 align-middle text-sm text-darknavy", getColumnMetaClassName(cell.column.columnDef.meta))}>
                  {renderCashAdvanceTableCell(cell.column.id, row.original, () => (
                    <CashAdvanceRecordActions
                      hasApprovalSetup={hasApprovalSetup}
                      record={row.original}
                      onUpdateStatus={updateEntryStatus}
                      onDeleteRecord={deleteEntry}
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
