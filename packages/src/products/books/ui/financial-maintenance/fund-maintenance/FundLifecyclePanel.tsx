"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  FundCountPurposeLabels,
  FundLifecycleActionTitles,
  FundLifecycleTabs,
  FundMovementLabels,
  type FundLifecycleAction,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/fund-maintenance/FundMaintenanceConstants";
import { useFundBalance } from "@gr8books/frontend/products/books/hooks/financial-maintenance/fund-maintenance/useFundBalance";
import { useResponsibilityCenterLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import {
  closeFund,
  fetchFund,
  fetchFundHistory,
  FundMaintenanceQueryKeys,
  reassignFundResponsibilityCenter,
  setFundStatus,
  turnOverFund,
  type Fund,
} from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import { FundOpeningPanel } from "@gr8books/frontend/products/books/ui/financial-maintenance/fund-maintenance/FundOpeningPanel";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { ModuleStatusBadge } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import { ModuleTabs } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleTabs";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { formatDateTime } from "@gr8books/frontend/shared/utils/date.util";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

type Tab = (typeof FundLifecycleTabs)[number]["id"];
type Action = FundLifecycleAction;
const Tabs = FundLifecycleTabs;
const MovementLabels = FundMovementLabels;
const PurposeLabels = FundCountPurposeLabels;
const ActionTitles = FundLifecycleActionTitles;
const cellClassName = "px-3 py-2 text-sm text-darknavy";
const headClassName = "px-3 py-2 text-left text-xs font-semibold uppercase text-darknavy/60";
const dateTime = (value?: string | null) => formatDateTime(value ?? undefined, { emptyValue: "", locale: "en-US" });

/**
 * Fund lifecycle (decision 2026-11-28, round 2): balance, history, custodian periods, counts and the controlled actions
 * (closure, turnover, responsibility center reassignment). The server enforces every gate; the buttons only follow status.
 */
export function FundLifecyclePanel({ fund, canUpdate, onChanged }: { fund: Fund; canUpdate: boolean; onChanged: (fund: Fund) => void }) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const queryClient = useQueryClient();
  // A Pending fund opens on its setup (New Fund or Existing Fund opening).
  const [tab, setTab] = useState<Tab>(fund.status === "PENDING" ? "opening" : "balance");
  const [action, setAction] = useState<Action | null>(null);
  const [remarks, setRemarks] = useState("");
  const [countSheetId, setCountSheetId] = useState("");
  const [centerId, setCenterId] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [historyRange, setHistoryRange] = useState<DateRangeValue>({ from: "", to: "" });
  const [historyPage, setHistoryPage] = useState(1);
  const historyQuery = {
    page: historyPage, limit: 50,
    ...(historyRange.from ? { from: `${historyRange.from}T00:00:00+08:00` } : {}),
    ...(historyRange.to ? { to: `${historyRange.to}T23:59:59.999+08:00` } : {}),
  };
  const { balance } = useFundBalance(fund.id);
  const history = useQuery({
    queryKey: [...FundMaintenanceQueryKeys.history(activeCompanyId, fund.id), historyQuery],
    queryFn: () => fetchFundHistory(fund.id, historyQuery),
    enabled: activeCompanyId !== null,
  });
  const centers = useResponsibilityCenterLookup({ status: "ACTIVE" }, { enabled: action === "reassign" });
  const centerOptions = (centers.data ?? [])
    .filter((option) => option.centerId !== fund.responsibilityCenter.id)
    .map((option) => ({ value: option.centerId, name: option.name, label: option.code }));
  const turnoverSheets = (history.data?.countSheets ?? []).filter((sheet) => sheet.countPurpose === "TURNOVER" && sheet.status === "APPROVED");
  const isOperating = fund.status === "ACTIVE" || fund.status === "SUSPENDED";
  const money = (value: number) => formatCurrency(value, fund.currencyCode);

  function open(next: Action) {
    setRemarks("");
    setCountSheetId(next === "turnover" ? (turnoverSheets[0]?.id ?? "") : "");
    setCenterId("");
    setAction(next);
  }

  async function confirm() {
    if (!action) return;
    if (action === "turnover" && !countSheetId) return void toast.error("Select the approved turnover count sheet.");
    if (action === "reassign" && (!centerId || !remarks.trim())) return void toast.error("Select the Responsibility Center and enter the reason.");
    setIsPending(true);
    try {
      const updated =
        action === "initiateClosure"
          ? await setFundStatus(fund.id, "FOR_CLOSURE", remarks.trim() || undefined)
          : action === "cancelClosure"
            ? await setFundStatus(fund.id, "ACTIVE", remarks.trim() || undefined)
            : action === "close"
              ? await closeFund(fund.id, remarks.trim() || undefined)
              : action === "turnover"
                ? await turnOverFund(fund.id, countSheetId, remarks.trim() || undefined)
                : await reassignFundResponsibilityCenter(fund.id, centerId, remarks.trim());
      setAction(null);
      toast.success(`Fund ${updated.fundCode} updated.`);
      await queryClient.invalidateQueries({ queryKey: FundMaintenanceQueryKeys.all });
      onChanged(updated);
    } catch (cause) {
      toast.error(getApiErrorMessage(cause, "Could not update the fund."));
    } finally {
      setIsPending(false);
    }
  }

  const descriptions: Record<Action, string> = {
    initiateClosure: `${fund.fundName} will accept no new vouchers. Replenish it, count it with a Closure count sheet, then return its cash.`,
    cancelClosure: `${fund.fundName} will be active again.`,
    close: `${fund.fundName} will be closed for good. Its history stays available.`,
    turnover: `The incoming custodian named on the turnover count sheet becomes accountable for ${fund.fundName}.`,
    reassign: `New documents of ${fund.fundName} will default to the new Responsibility Center. Existing documents keep theirs.`,
  };

  return (
    <div className="grid min-w-0 gap-3">
      {canUpdate && fund.status !== "CLOSED" && fund.status !== "PENDING" && (
        <div className="flex flex-wrap gap-2">
          {isOperating && (
            <>
              <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={() => open("turnover")}>
                Complete Turnover
              </button>
              <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={() => open("reassign")}>
                Reassign Responsibility Center
              </button>
              <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={() => open("initiateClosure")}>
                Initiate Closure
              </button>
            </>
          )}
          {fund.status === "FOR_CLOSURE" && (
            <>
              <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={() => open("cancelClosure")}>
                Cancel Closure
              </button>
              <button type="button" className={moduleHeaderActionClassNames.primary} onClick={() => open("close")}>
                Close Fund
              </button>
            </>
          )}
        </div>
      )}

      <ModuleTabs ariaLabel="Fund details" variant="compact" activeTab={tab} onTabChange={setTab} tabs={Tabs} />
      {history.isError && <p role="alert" className="text-sm text-coralpink">Could not load fund history. <button type="button" className="underline" onClick={() => void history.refetch()}>Retry</button></p>}

      {tab === "opening" && (
        <FundOpeningPanel
          fund={fund}
          canUpdate={canUpdate}
          onChanged={() => {
            void fetchFund(fund.id).then(onChanged, () => undefined);
          }}
        />
      )}

      {tab === "balance" && (
        <dl className="grid grid-cols-1 gap-x-6 gap-y-2 rounded-lg border border-darknavy/10 p-3 text-sm sm:grid-cols-2">
          {[
            ["Authorized Fund", balance?.authorizedAmount],
            ["Expected Cash Balance", balance?.expectedCashAmount],
            ["Reserved Amount", balance?.reservedAmount],
            ["Available for Disbursement", balance?.availableAmount],
            ["Excess Pending Disposition (not spendable)", balance?.excessCashAmount],
            ["Checks Not Yet Encashed (not spendable)", balance?.unencashedCheckAmount],
            ["Outstanding Paid Vouchers", balance?.outstandingPaidAmount],
            ["Pending Replenishment (part of outstanding)", balance?.pendingReplenishmentAmount],
            ["Pending Funding", balance?.pendingFundingAmount],
            ["Pending Return", balance?.pendingReturnAmount],
          ].map(([label, value]) => (
            <div key={String(label)} className="flex justify-between gap-3">
              <dt className="text-darknavy/70">{label}</dt>
              <dd className="font-medium tabular-nums">{money(Number(value ?? 0))}</dd>
            </div>
          ))}
        </dl>
      )}

      {tab === "history" && (
        <div className="grid gap-3">
        <DateRangePicker label="Movement Date Range" value={historyRange} onChange={(range) => { setHistoryRange(range); setHistoryPage(1); }} />
        {history.data && <p className="text-sm text-darknavy">Opening cash balance: {money(history.data.openingBalance)}</p>}
        <HistoryTable
          isLoading={history.isFetching}
          empty="No cash has moved through this fund yet."
          headers={["Date and Time", "Transaction", "Type", "Description", "Cash In", "Cash Out", "Running Balance"]}
          rows={(history.data?.movements ?? []).map((movement, index) => [
            `${index}`,
            dateTime(movement.at),
            [movement.module, movement.documentNo].filter(Boolean).join(" "),
            MovementLabels[movement.type] ?? movement.type,
            movement.description ?? "",
            movement.cashIn ? money(movement.cashIn) : "",
            movement.cashOut ? money(movement.cashOut) : "",
            money(movement.runningBalance),
          ])}
          numericFrom={4}
        />
        <div className="flex items-center justify-between gap-2 text-sm">
          <button type="button" disabled={historyPage <= 1 || history.isFetching} className={moduleHeaderActionClassNames.secondary} onClick={() => setHistoryPage((page) => page - 1)}>Previous</button>
          <span>Page {historyPage} of {history.data?.pagination.totalPages ?? 1}</span>
          <button type="button" disabled={!history.data || historyPage >= history.data.pagination.totalPages || history.isFetching} className={moduleHeaderActionClassNames.secondary} onClick={() => setHistoryPage((page) => page + 1)}>Next</button>
        </div>
        <HistoryTable isLoading={history.isFetching} empty="No lifecycle events in this period." headers={["Date and Time", "Action", "By", "Description"]}
          rows={(history.data?.events ?? []).map((event) => [event.id, dateTime(event.createdAt), event.action.replaceAll("_", " "), event.actorName, event.description])} />
        </div>
      )}

      {tab === "custodians" && (
        <HistoryTable
          isLoading={history.isLoading}
          empty="No custodian assignment recorded."
          headers={["Custodian", "From", "To", "Turnover Count"]}
          rows={(history.data?.custodianAssignments ?? []).map((row) => [
            row.id,
            `${row.custodianName} (${row.custodianCode})`,
            dateTime(row.effectiveFrom),
            row.effectiveTo ? dateTime(row.effectiveTo) : "Current",
            row.turnoverCountSheetNo ?? "",
          ])}
        />
      )}

      {tab === "counts" && (
        <HistoryTable
          isLoading={history.isLoading}
          empty="This fund has not been counted yet."
          headers={["Sheet No.", "Time of Count", "Purpose", "Status", "Result", "Cash on Hand", "Over / Short"]}
          rows={(history.data?.countSheets ?? []).map((sheet) => [
            sheet.id,
            sheet.sheetNo,
            dateTime(sheet.countedAt),
            PurposeLabels[sheet.countPurpose] ?? sheet.countPurpose,
            <ModuleStatusBadge key="status" status={sheet.status.replace("_", " ")} />,
            sheet.countResult ?? "",
            money(sheet.totalCashOnHand),
            money(sheet.overShortAmount),
          ])}
          numericFrom={5}
        />
      )}

      <AppDialog
        isOpen={action !== null}
        title={action ? ActionTitles[action] : ""}
        description={action ? descriptions[action] : ""}
        confirmLabel="Confirm"
        tone={action === "close" || action === "initiateClosure" ? "warning" : "default"}
        isPending={isPending}
        maxWidthClassName="max-w-lg"
        onCancel={() => {
          if (!isPending) setAction(null);
        }}
        onConfirm={confirm}
        content={
          <div className="grid gap-3 text-left">
            {action === "turnover" && (
              <FormField label="Turnover Count Sheet" required>
                <AppAdvancedDropdown
                  value={countSheetId}
                  options={turnoverSheets.map((sheet) => ({ value: sheet.id, name: `${sheet.sheetNo} · ${dateTime(sheet.countedAt)}` }))}
                  emptyMessage="Approve a Turnover count sheet that names the incoming custodian first."
                  onChange={(value) => setCountSheetId(String(value ?? ""))}
                />
              </FormField>
            )}
            {action === "reassign" && (
              <FormField label="New Responsibility Center" required>
                <AppAdvancedDropdown value={centerId} options={centerOptions} onChange={(value) => setCenterId(String(value ?? ""))} />
              </FormField>
            )}
            <FormField label={action === "reassign" ? "Reason" : "Remarks"} required={action === "reassign"}>
              <AppLimitedTextarea value={remarks} maxLength={500} onChange={(event) => setRemarks(event.target.value)} />
            </FormField>
          </div>
        }
      />
    </div>
  );
}

/** Small read-only table; rows are [key, ...cells]. Cells from `numericFrom` on are right-aligned amounts. */
function HistoryTable({
  headers,
  rows,
  empty,
  isLoading,
  numericFrom,
}: {
  headers: string[];
  rows: Array<[string, ...React.ReactNode[]]>;
  empty: string;
  isLoading: boolean;
  numericFrom?: number;
}) {
  const align = (index: number) => (numericFrom !== undefined && index >= numericFrom ? "text-right tabular-nums" : "");
  return (
    <div className="min-w-0 overflow-x-auto rounded-lg border border-darknavy/10">
      <table className="w-full min-w-max">
        <thead className="bg-darknavy/[0.03]">
          <tr>
            {headers.map((header, index) => (
              <th key={header} className={`${headClassName} ${align(index)}`}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={headers.length} className={`${cellClassName} text-center text-darknavy/60`}>
                {isLoading ? "Loading..." : empty}
              </td>
            </tr>
          ) : (
            rows.map(([key, ...cells]) => (
              <tr key={key} className="border-t border-darknavy/5">
                {cells.map((cell, index) => (
                  <td key={index} className={`${cellClassName} ${align(index)}`}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
