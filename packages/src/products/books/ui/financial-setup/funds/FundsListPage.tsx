"use client";

import { useCallback, useEffect, useState } from "react";
import { Archive, CheckCircle2, CircleOff, CirclePause, Hourglass, List, Plus, Upload } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { FundsImportDialog } from "@gr8books/frontend/products/books/ui/financial-setup/funds/FundsImportDialog";
import { ModuleImportHistory } from "@gr8books/frontend/products/books/ui/import-history/ModuleImportHistory";
import toast from "react-hot-toast";
import {
  FundClassificationFilterOptions,
  FundsTablePaginationStorageKey,
  FundStatusFilterOptions,
} from "@gr8books/frontend/products/books/constants/financial-setup/funds/FundsConstants";
import { useFundsTable } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundsTable";
import { fetchFunds, saveFund, FundsQueryKeys, setFundStatus, type Fund } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import { FundsDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/funds/FundsDrawer";
import { FundsTableRow } from "@gr8books/frontend/products/books/ui/financial-setup/funds/FundsTableRow";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import type { FundsListResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
  ModuleTableColumnVisibilityButton,
  ModuleTableFilterSelect,
  ModuleTableResetButton,
  ModuleTableSearch,
  ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleStatisticCards } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

const NoFunds: Fund[] = [];

export function FundsListPage() {
  const queryClient = useQueryClient();
  const [isImportOpen, setIsImportOpen] = useState(false);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const [result, setResult] = useState<FundsListResponseDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchedAt, setFetchedAt] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [classification, setClassification] = useState("");
  const [status, setStatus] = useState("");
  const [drawer, setDrawer] = useState<{ mode: "add" | "edit" | "view"; record?: Fund } | null>(null);
  const [pendingStatusFund, setPendingStatusFund] = useState<Fund | null>(null);
  const funds = result?.funds ?? NoFunds;
  const permissions = result?.permissions;
  const table = useFundsTable(funds, { query, classification, status });

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      setResult(await fetchFunds(activeBranchId));
      setFetchedAt(Date.now());
      setError("");
    } catch (cause) {
      const message = getApiErrorMessage(cause, "Could not load funds.");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeBranchId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function confirmStatusChange() {
    if (!pendingStatusFund) return;
    try {
      await setFundStatus(pendingStatusFund.id, pendingStatusFund.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE");
      setPendingStatusFund(null);
      await refresh();
    } catch (cause) {
      toast.error(getApiErrorMessage(cause, "Could not update the fund status."));
    }
  }

  const statistics = result?.statistics;
  const isSuspending = pendingStatusFund?.status === "ACTIVE";

  return (
    <section className="grid min-w-0 gap-3 text-darknavy">
      <ModuleHeader
        variant="panel"
        titleAs="h1"
        title="Funds"
        description="Petty cash and revolving funds, each with one accountable employee custodian."
        eyebrow="Financial Setup"
        actions={
          permissions?.canCreate ? (
            <>
              <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={() => setIsImportOpen(true)}>
                <Upload className="h-4 w-4" aria-hidden="true" />
                Import
              </button>
              <button type="button" className={moduleHeaderActionClassNames.primary} onClick={() => setDrawer({ mode: "add" })}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                New Fund
              </button>
            </>
          ) : undefined
        }
      />
      <ModuleStatisticCards
        compact
        columns="six"
        isLoading={loading}
        items={[
          { icon: List, label: "Total Funds", value: statistics?.totalFunds ?? 0, summary: "All funds in this branch" },
          { icon: CheckCircle2, label: "Active Funds", value: statistics?.activeFunds ?? 0, summary: "Available for expenditure" },
          { icon: Hourglass, label: "Pending", value: statistics?.pendingFundingFunds ?? 0, summary: "Awaiting establishment payment" },
          { icon: CirclePause, label: "Suspended Funds", value: statistics?.suspendedFunds ?? 0, summary: "No new expenditure" },
          { icon: Archive, label: "For Closure", value: statistics?.forClosureFunds ?? 0, summary: "Being reconciled and returned" },
          { icon: CircleOff, label: "Closed Funds", value: statistics?.closedFunds ?? 0, summary: "Reconciled and returned" },
        ]}
      />
      <div className="min-w-0 overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
        <ModuleTable
          table={table}
          tableTitle="Funds"
          isLoading={loading}
          isSyncing={refreshing && !loading}
          lastSyncedAt={fetchedAt}
          showSyncDate
          syncTimestampLabel="Last fetched"
          density="compact"
          variant="embedded"
          minWidthClassName="min-w-0"
          fitColumnsToContainer
          maxHeightClassName=""
          scrollContainerClassName="overflow-x-auto"
          paginationStorageKey={FundsTablePaginationStorageKey}
          emptyTitle={error ? "Funds could not be loaded" : "No funds"}
          emptyDescription={error || "Add a fund and assign its custodian before recording petty cash or revolving fund vouchers."}
          toolbar={
            <ModuleTableToolbar className="@container min-w-0 !grid-cols-1 !gap-2 !p-3 sm:!gap-2 sm:!p-3">
              <div className="grid min-w-0 grid-cols-1 gap-2 @min-[28rem]:grid-cols-2 @min-[44rem]:grid-cols-[minmax(14rem,1.4fr)_minmax(9rem,0.8fr)_minmax(9rem,0.8fr)_auto]">
                <div className="@min-[28rem]:col-span-2 @min-[44rem]:col-span-1">
                  <ModuleTableSearch label="Search Funds" placeholder="Search Funds" value={query} onChange={setQuery} />
                </div>
                <ModuleTableFilterSelect label="Fund Type" value={classification} onChange={setClassification} options={FundClassificationFilterOptions} />
                <ModuleTableFilterSelect label="Status" value={status} onChange={setStatus} options={FundStatusFilterOptions} />
                <div className="grid w-full grid-cols-2 gap-2 @min-[28rem]:w-[7rem] @min-[28rem]:self-end">
                  <ModuleTableColumnVisibilityButton table={table} />
                  <ModuleTableResetButton className="px-2" disabled={loading || refreshing} isRefreshing={refreshing && !loading} onClick={() => void refresh()}>
                    <span className="sr-only">Refresh</span>
                  </ModuleTableResetButton>
                </div>
              </div>
            </ModuleTableToolbar>
          }
          renderRow={(row) => (
            <FundsTableRow
              key={row.id}
              row={row}
              canEdit={Boolean(permissions?.canUpdate)}
              onView={(record) => setDrawer({ mode: "view", record })}
              onEdit={(record) => setDrawer({ mode: "edit", record })}
              onToggleStatus={setPendingStatusFund}
            />
          )}
        />
      </div>
      {permissions?.canView && <ModuleImportHistory moduleKey="funds" />}
      {permissions?.canCreate && isImportOpen && (
        <FundsImportDialog
          isOpen
          onClose={() => setIsImportOpen(false)}
          onImportRow={(values) => saveFund({
            ...values,
            cashOverAccountId: values.cashOverAccountId || null,
            cashShortAccountId: values.cashShortAccountId || null,
            ...(activeBranchId ? { branchUnitId: activeBranchId } : {}),
          })}
          onImported={async () => {
            await Promise.all([refresh(), queryClient.invalidateQueries({ queryKey: FundsQueryKeys.all })]);
          }}
        />
      )}
      {drawer && (
        <FundsDrawer
          key={`${drawer.mode}-${drawer.record?.id ?? "new"}`}
          mode={drawer.mode}
          record={drawer.record}
          branchUnitId={activeBranchId ?? null}
          canUpdate={Boolean(permissions?.canUpdate)}
          onClose={() => setDrawer(null)}
          onSaved={() => {
            setDrawer(null);
            void refresh();
          }}
        />
      )}
      <AppDialog
        isOpen={Boolean(pendingStatusFund)}
        title={isSuspending ? "Suspend Fund?" : "Reactivate Fund?"}
        description={
          isSuspending
            ? `${pendingStatusFund?.fundName ?? "This fund"} will accept no new petty cash or revolving fund vouchers until it is reactivated.`
            : `${pendingStatusFund?.fundName ?? "This fund"} will be available for new vouchers again.`
        }
        confirmLabel={isSuspending ? "Suspend" : "Reactivate"}
        tone={isSuspending ? "deactivate" : "activate"}
        onCancel={() => setPendingStatusFund(null)}
        onConfirm={confirmStatusChange}
      />
    </section>
  );
}
