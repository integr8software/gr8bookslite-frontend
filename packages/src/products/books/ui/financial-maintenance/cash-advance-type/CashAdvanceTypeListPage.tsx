"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, CirclePause, List, Plus } from "lucide-react";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { CashAdvanceTypeDefaultColumnVisibility, CashAdvanceTypeTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/financial-maintenance/cash-advance-type/CashAdvanceTypeConstants";
import { useCashAdvanceTypesTable } from "@gr8books/frontend/products/books/hooks/financial-maintenance/cash-advance-type/useCashAdvanceTypesTable";
import { useCashAdvanceMaintenanceAccess } from "@gr8books/frontend/products/books/hooks/financial-maintenance/useCashAdvanceMaintenanceAccess";
import { fetchCashAdvanceTypes, setCashAdvanceTypeStatus, type CashAdvanceType } from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-type/CashAdvanceTypeApi";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import { CashAdvanceTypeDrawer } from "@gr8books/frontend/products/books/ui/financial-maintenance/cash-advance-type/CashAdvanceTypeDrawer";
import { CashAdvanceTypeTableRow } from "@gr8books/frontend/products/books/ui/financial-maintenance/cash-advance-type/CashAdvanceTypeTableRow";
import { EmptyAmountRange } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ModuleTableColumnVisibilityButton, ModuleTableFilterSelect, ModuleTableResetButton, ModuleTableSearch, ModuleTableToolbar } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";

/** `embedded` renders inside the Module Settings "CA Types" tab: compact header, no page title or statistic cards. */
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
  const table = useCashAdvanceTypesTable(types, query, status, amountRange);
  const hasExtraColumns = Object.keys(CashAdvanceTypeDefaultColumnVisibility).some((id) => table.getColumn(id)?.getIsVisible());

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      setTypes(await fetchCashAdvanceTypes());
      setFetchedAt(Date.now());
      setError("");
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Could not load Cash Advance Types.";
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
      toast.error(cause instanceof Error ? cause.message : "Could not update status.");
    }
  }

  if (access.isLoading) return <div className="p-6">Loading Cash Advance Type maintenance...</div>;
  if (!access.canView) return <div className="p-6">You do not have permission to view Cash Advance Types.</div>;

  return (
    <section className="grid min-w-0 gap-3 text-darknavy">
      {embedded ? (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-semibold">CA Type Maintenance</h3>
            <p className="text-sm text-darknavy/60">Company-wide types, limits, due date basis, and liquidation terms.</p>
          </div>
          {access.canEdit ? <button type="button" className={moduleHeaderActionClassNames.primary} onClick={() => setDrawer({ mode: "add" })}><Plus className="h-4 w-4" aria-hidden="true" />Add CA Type</button> : null}
        </div>
      ) : (
        <>
          <ModuleHeader variant="panel" titleAs="h1" title="Cash Advance Type Maintenance" description="Maintain company-wide types, limits, and liquidation terms." eyebrow="Financial Maintenance"
            actions={access.canEdit ? <button type="button" className={moduleHeaderActionClassNames.primary} onClick={() => setDrawer({ mode: "add" })}><Plus className="h-4 w-4" aria-hidden="true" />Add Cash Advance Type</button> : undefined} />
          <ModuleStatisticCards compact className="!gap-3 xl:grid-cols-3" isLoading={loading} items={[
            { icon: List, label: "Total Types", value: types.length, summary: "All Cash Advance Types" },
            { icon: CheckCircle2, label: "Active Types", value: types.filter((item) => item.status === "ACTIVE").length, summary: "Available for selection" },
            { icon: CirclePause, label: "Inactive Types", value: types.filter((item) => item.status === "INACTIVE").length, summary: "Unavailable for new advances" },
          ]} />
        </>
      )}
      <div className="min-w-0 overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
        <ModuleTable
          table={table}
          tableTitle="Cash Advance Types"
          isLoading={loading}
          isSyncing={refreshing}
          lastSyncedAt={fetchedAt}
          showSyncDate
          syncTimestampLabel="Last fetched"
          columnWidths={hasExtraColumns ? undefined : { code: "17%", name: "31%", liquidationTermName: "17%", limit: "10%", status: "10%", actions: "15%" }}
          density="compact" variant="embedded" minWidthClassName={hasExtraColumns ? "min-w-[48rem]" : "min-w-0"}
          useColumnSizing={hasExtraColumns} maxHeightClassName="" scrollContainerClassName={hasExtraColumns ? "overflow-x-auto" : "overflow-visible"}
          paginationStorageKey={CashAdvanceTypeTablePaginationStorageKey}
          emptyTitle={error ? "Cash Advance Types could not be loaded" : "No Cash Advance Types"}
          emptyDescription={error || "Add a Cash Advance Type to define its limit and liquidation rules."}
          toolbar={<ModuleTableToolbar className="@container min-w-0 !grid-cols-1 !gap-2 !p-3 sm:!gap-2 sm:!p-3">
            <div className="grid min-w-0 grid-cols-1 gap-2 @min-[28rem]:grid-cols-2 @min-[44rem]:grid-cols-[minmax(14rem,1.4fr)_minmax(10rem,1fr)_minmax(8rem,0.8fr)_auto]">
              <div className="@min-[28rem]:col-span-2 @min-[44rem]:col-span-1"><ModuleTableSearch label="Search Cash Advance Types" placeholder="Search code or name" value={query} onChange={setQuery} /></div>
              <AmountRangePicker label="Amount Range" value={amountRange} onChange={setAmountRange} />
              <ModuleTableFilterSelect label="Status" value={status} onChange={setStatus} options={[{ label: "All", value: "" }, { label: "Active", value: "ACTIVE" }, { label: "Inactive", value: "INACTIVE" }]} />
              <div className="grid w-full grid-cols-2 gap-2 @min-[28rem]:w-[7rem] @min-[28rem]:self-end">
                <ModuleTableColumnVisibilityButton table={table} />
                <ModuleTableResetButton className="px-2" isRefreshing={refreshing} onClick={() => void refresh()}><span className="sr-only">Refresh</span></ModuleTableResetButton>
              </div>
            </div>
          </ModuleTableToolbar>}
          renderRow={(row) => <CashAdvanceTypeTableRow key={row.id} row={row} canEdit={access.canEdit} onView={(record) => setDrawer({ mode: "view", record })} onEdit={(record) => setDrawer({ mode: "edit", record })} onToggleStatus={setPendingStatusType} />}
        />
      </div>
      {drawer && <CashAdvanceTypeDrawer key={`${drawer.mode}-${drawer.record?.id ?? "new"}`} mode={drawer.mode} record={drawer.record} onClose={() => setDrawer(null)} onSaved={() => {
        setDrawer(null);
        void refresh();
        void queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
      }} />}
      <AppDialog isOpen={Boolean(pendingStatusType)} title={pendingStatusType?.status === "ACTIVE" ? "Deactivate Cash Advance Type?" : "Activate Cash Advance Type?"}
        description={pendingStatusType?.status === "ACTIVE" ? `${pendingStatusType.name} will remain in history but will no longer be available for new Cash Advances.` : `${pendingStatusType?.name ?? "This Cash Advance Type"} will be available for selection again.`}
        confirmLabel={pendingStatusType?.status === "ACTIVE" ? "Deactivate" : "Activate"} tone={pendingStatusType?.status === "ACTIVE" ? "deactivate" : "activate"}
        onCancel={() => setPendingStatusType(null)} onConfirm={confirmStatusChange} />
    </section>
  );
}
