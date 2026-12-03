"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, CirclePause, List } from "lucide-react";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  CashAdvanceTypeExportColumns,
  CashAdvanceTypeTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/cash-advance-type/CashAdvanceTypeConstants";
import { useCashAdvanceTypesTable } from "@gr8books/frontend/products/books/hooks/financial-maintenance/cash-advance-type/useCashAdvanceTypesTable";
import { useCashAdvanceMaintenanceAccess } from "@gr8books/frontend/products/books/hooks/financial-maintenance/useCashAdvanceMaintenanceAccess";
import {
  fetchCashAdvanceTypes,
  saveCashAdvanceType,
  setCashAdvanceTypeStatus,
  type CashAdvanceType,
} from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-type/CashAdvanceTypeApi";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import { CashAdvanceTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/cash-advance-type/CashAdvanceTypeDrawer";
import { CashAdvanceTypeHeader } from "@gr8books/frontend/products/books/ui/financial-maintenance/cash-advance-type/CashAdvanceTypeHeader";
import { CashAdvanceTypeImportDialog } from "@gr8books/frontend/products/books/ui/financial-maintenance/cash-advance-type/CashAdvanceTypeImportDialog";
import type { CashAdvanceTypeImport } from "@gr8books/frontend/products/books/types/financial-maintenance/cash-advance-type/CashAdvanceTypeTypes";
import { CashAdvanceTypeTableRow } from "@gr8books/frontend/products/books/ui/financial-maintenance/cash-advance-type/CashAdvanceTypeTableRow";
import { EmptyAmountRange } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableExportButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

/** `embedded` renders inside the Module Settings "Cash Advance Type" tab: compact header, no page title or statistic cards. */
export function CashAdvanceTypeListPage({ embedded = false }: { embedded?: boolean } = {}) {
  const access = useCashAdvanceMaintenanceAccess();
  const queryClient = useQueryClient();
  const [types, setTypes] = useState<CashAdvanceType[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchedAt, setFetchedAt] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [amountRange, setAmountRange] = useState(EmptyAmountRange);
  const [drawer, setDrawer] = useState<{ mode: "add" | "edit" | "view"; record?: CashAdvanceType } | null>(null);
  const [pendingStatusType, setPendingStatusType] = useState<CashAdvanceType | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const table = useCashAdvanceTypesTable(types, query, status, amountRange);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      setTypes(await fetchCashAdvanceTypes());
      setFetchedAt(Date.now());
      setError("");
    } catch (cause) {
      const message = getApiErrorMessage(cause, "Could not load Cash Advance Types.");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (access.isLoading || !access.canView) return;
    void refresh();
  }, [access.canView, access.isLoading, refresh]);

  async function confirmStatusChange() {
    if (!pendingStatusType || !access.canEdit) return;
    try {
      await setCashAdvanceTypeStatus(pendingStatusType.id, pendingStatusType.status === "ACTIVE" ? "INACTIVE" : "ACTIVE");
      setPendingStatusType(null);
      await Promise.all([refresh(), queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all })]);
    } catch (cause) {
      toast.error(getApiErrorMessage(cause, "Could not update status."));
    }
  }

  async function importTypes(rows: CashAdvanceTypeImport[]) {
    if (!access.canEdit) return;
    let imported = 0;
    try {
      for (const row of rows) {
        const saved = await saveCashAdvanceType({
          ...(row.code ? { code: row.code } : {}),
          name: row.name,
          advanceAccountId: row.advanceAccountId,
          description: row.description,
          limit: row.limit,
          liquidationTermId: row.liquidationTermId,
          dueDateBasis: row.dueDateBasis,
          defaultPaymentTypeId: row.defaultPaymentTypeId,
          defaultDisbursementMethod: row.defaultDisbursementMethod,
        });
        if (row.status !== saved.status) await setCashAdvanceTypeStatus(saved.id, row.status);
        imported += 1;
      }
    } catch (cause) {
      throw new Error(
        `${imported} of ${rows.length} Cash Advance Types imported. ${getApiErrorMessage(cause, "Import stopped.")}`,
      );
    } finally {
      await refresh();
      await queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
    }
  }

  if (!access.isLoading && !access.canView) {
    return <div className="p-6">You do not have permission to view Cash Advance Types.</div>;
  }

  return (
    <section className="grid min-w-0 gap-3 text-darknavy">
      <CashAdvanceTypeHeader
        embedded={embedded}
        canEdit={access.canEdit}
        onAdd={() => setDrawer({ mode: "add" })}
        onImport={() => setIsImportOpen(true)}
        isSyncing={refreshing && !loading}
        lastSyncedAt={fetchedAt}
      />
      {!embedded && (
        <>
          <ModuleStatisticCards
            compact
            className="!gap-3 xl:grid-cols-3"
            isLoading={loading || access.isLoading}
            items={[
              { icon: List, label: "Total Types", value: types.length, summary: "All Cash Advance Types" },
              {
                icon: CheckCircle2,
                label: "Active Types",
                value: types.filter((item) => item.status === "ACTIVE").length,
                summary: "Available for selection",
              },
              {
                icon: CirclePause,
                label: "Inactive Types",
                value: types.filter((item) => item.status === "INACTIVE").length,
                summary: "Unavailable for new advances",
              },
            ]}
          />
        </>
      )}
      <div className="min-w-0 overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
        <ModuleTable
          table={table}
          // Embedded: the section header already names the list and shows the Live status.
          tableTitle={embedded ? undefined : "Cash Advance Types"}
          isLoading={loading || access.isLoading}
          isSyncing={!embedded && refreshing && !loading}
          lastSyncedAt={embedded ? null : fetchedAt}
          showSyncDate
          syncTimestampLabel="Last fetched"
          density="compact"
          variant="embedded"
          minWidthClassName="min-w-0"
          useColumnSizing
          enableColumnResizing
          fitColumnsToContainer
          maxHeightClassName=""
          scrollContainerClassName="overflow-x-auto"
          paginationStorageKey={CashAdvanceTypeTablePaginationStorageKey}
          emptyTitle={error ? "Cash Advance Types could not be loaded" : "No Cash Advance Types"}
          emptyDescription={error || "Add a Cash Advance Type to define its limit and liquidation rules."}
          toolbar={
            <ModuleTableToolbar className="@container min-w-0 !grid-cols-1 !gap-2 !p-3 sm:!gap-2 sm:!p-3">
              <div className="grid min-w-0 grid-cols-1 gap-2 @min-[28rem]:grid-cols-2 @min-[44rem]:grid-cols-[minmax(14rem,1.4fr)_minmax(10rem,1fr)_minmax(8rem,0.8fr)_auto]">
                <div className="@min-[28rem]:col-span-2 @min-[44rem]:col-span-1">
                  <ModuleTableSearch
                    label="Search Cash Advance Types"
                    placeholder="Search code or name"
                    value={query}
                    onChange={setQuery}
                  />
                </div>
                <AmountRangePicker label="Amount Range" value={amountRange} onChange={setAmountRange} />
                <ModuleTableFilterSelect
                  label="Status"
                  value={status}
                  onChange={setStatus}
                  options={[
                    { label: "All", value: "" },
                    { label: "Active", value: "ACTIVE" },
                    { label: "Inactive", value: "INACTIVE" },
                  ]}
                />
                <div className="grid w-full grid-cols-3 gap-2 @min-[28rem]:w-[10.75rem] @min-[28rem]:self-end">
                  <ModuleTableColumnVisibilityButton table={table} />
                  {access.canExport ? <ModuleTableExportButton allRows={types} filteredRows={table.getPrePaginationRowModel().rows.map((row) => row.original)} columns={CashAdvanceTypeExportColumns} fileName="cash-advance-types" title="Cash Advance Types" table={table} isFiltered={Boolean(query.trim() || status || amountRange.from || amountRange.to)} /> : <span />}

                  <ModuleTableResetButton
                    className="px-2"
                    disabled={loading || access.isLoading || refreshing}
                    isRefreshing={refreshing && !loading}
                    onClick={() => void refresh()}
                  >
                    <span className="sr-only">Refresh</span>
                  </ModuleTableResetButton>
                </div>
              </div>
            </ModuleTableToolbar>
          }
          renderRow={(row) => (
            <CashAdvanceTypeTableRow
              key={row.id}
              row={row}
              canEdit={access.canEdit}
              onView={(record) => setDrawer({ mode: "view", record })}
              onEdit={(record) => setDrawer({ mode: "edit", record })}
              onToggleStatus={setPendingStatusType}
            />
          )}
        />
      </div>
      {drawer && (
        <CashAdvanceTypeDrawer
          key={`${drawer.mode}-${drawer.record?.id ?? "new"}`}
          mode={drawer.mode}
          record={drawer.record}
          onClose={() => setDrawer(null)}
          onSaved={() => {
            setDrawer(null);
            void refresh();
            void queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
          }}
        />
      )}
      {access.canEdit && isImportOpen && (
        <CashAdvanceTypeImportDialog existing={types} isOpen onClose={() => setIsImportOpen(false)} onImport={importTypes} />
      )}
      <AppDialog
        isOpen={Boolean(pendingStatusType)}
        title={pendingStatusType?.status === "ACTIVE" ? "Deactivate Cash Advance Type?" : "Activate Cash Advance Type?"}
        description={
          pendingStatusType?.status === "ACTIVE"
            ? `${pendingStatusType.name} will remain in history but will no longer be available for new Cash Advances.`
            : `${pendingStatusType?.name ?? "This Cash Advance Type"} will be available for selection again.`
        }
        confirmLabel={pendingStatusType?.status === "ACTIVE" ? "Deactivate" : "Activate"}
        tone={pendingStatusType?.status === "ACTIVE" ? "deactivate" : "activate"}
        onCancel={() => setPendingStatusType(null)}
        onConfirm={confirmStatusChange}
      />
    </section>
  );
}
