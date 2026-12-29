"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  FundLifecycleActionTitles,
  FundLifecycleTabs,
  FundMovementLabels,
  FundStatusNotices,
  FundTurnoverNoSheetMessage,
  type FundLifecycleAction,
  FundLifecycleActionIconTones,
} from "@gr8books/frontend/products/books/constants/financial-setup/funds/FundsConstants";
import { useFundBalance } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundBalance";
import {
  closeFund,
  fetchFund,
  fetchFundHistory,
  FundsQueryKeys,
  setFundStatus,
  turnOverFund,
  type Fund,
} from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import { FundOpeningPanel } from "@gr8books/frontend/products/books/ui/financial-setup/funds/FundOpeningPanel";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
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
const ActionTitles = FundLifecycleActionTitles;
const cellClassName = "px-3 py-2 text-sm text-darknavy";
const headClassName = "px-3 py-2 text-left text-xs font-semibold uppercase text-darknavy/60";
const dateTime = (value?: string | null) => formatDateTime(value ?? undefined, { emptyValue: "", locale: "en-US" });

export function FundLifecyclePanel({ fund, canUpdate, onChanged }: { fund: Fund; canUpdate: boolean; onChanged: (fund: Fund) => void }) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>(fund.status === "PENDING" ? "opening" : "balance");
  const [action, setAction] = useState<Action | null>(null);
  const [remarks, setRemarks] = useState("");
  const [countSheetId, setCountSheetId] = useState("");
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
    queryKey: [...FundsQueryKeys.history(activeCompanyId, fund.id), historyQuery],
    queryFn: () => fetchFundHistory(fund.id, historyQuery),
    enabled: activeCompanyId !== null,
  });
  const turnoverSheets = (history.data?.countSheets ?? []).filter((sheet) => sheet.countPurpose === "TURNOVER" && sheet.status === "APPROVED");
  const isOperating = fund.status === "ACTIVE" || fund.status === "SUSPENDED";
  const money = (value: number) => formatCurrency(value, fund.currencyCode);

  function open(next: Action) {
    setRemarks("");
    setCountSheetId(next === "turnover" ? (turnoverSheets[0]?.id ?? "") : "");
    setAction(next);
  }

  async function confirm() {
    if (!action) return;
    if (action === "turnover" && !countSheetId) return void toast.error("Select the approved turnover count sheet.");
    setIsPending(true);
    try {
      const updated =
        action === "suspend"
          ? await setFundStatus(fund.id, "SUSPENDED", remarks.trim() || undefined)
        : action === "initiateClosure"
          ? await setFundStatus(fund.id, "FOR_CLOSURE", remarks.trim() || undefined)
          : action === "cancelClosure" || action === "reactivate"
            ? await setFundStatus(fund.id, "ACTIVE", remarks.trim() || undefined)
            : action === "close"
              ? await closeFund(fund.id, remarks.trim() || undefined)
              : await turnOverFund(fund.id, countSheetId, remarks.trim() || undefined);
      setAction(null);
      toast.success(`Fund ${updated.fundCode} updated.`);
      await queryClient.invalidateQueries({ queryKey: FundsQueryKeys.all });
      onChanged(updated);
    } catch (cause) {
      toast.error(getApiErrorMessage(cause, "Could not update the fund."));
    } finally {
      setIsPending(false);
    }
  }

  const descriptions: Record<Action, string> = {
    suspend: `${fund.fundName} will accept no new petty cash or revolving fund vouchers until it is reactivated.`,
    reactivate: `${fund.fundName} will accept new vouchers again.`,
    initiateClosure: `${fund.fundName} will accept no new vouchers. Replenish it, count it with a Closure count sheet, then return its cash.`,
    cancelClosure: `${fund.fundName} will be active again.`,
    close: `${fund.fundName} will be closed for good. Its history stays available.`,
    turnover: `The incoming custodian named on the turnover count sheet becomes accountable for ${fund.fundName}.`,
  };

  return (
    <div className="grid min-w-0 gap-5">
      {canUpdate && fund.status !== "CLOSED" && fund.status !== "PENDING" && (
        <div className="flex flex-wrap gap-3">
          {isOperating && (
            <>
              <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={() => open(fund.status === "ACTIVE" ? "suspend" : "reactivate")}>
                {fund.status === "ACTIVE" ? "Suspend" : "Reactivate"}
              </button>
              <button type="button" className={moduleHeaderActionClassNames.secondary} onClick={() => open("turnover")}>
                Complete Turnover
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

      {FundStatusNotices[fund.status] && <p className="text-sm text-darknavy/70">{FundStatusNotices[fund.status]}</p>}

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
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 rounded-lg border border-darknavy/10 p-4 text-sm sm:grid-cols-2">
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
        <div className="grid gap-4">
        <DateRangePicker label="Movement Date Range" value={historyRange} onChange={(range) => { setHistoryRange(range); setHistoryPage(1); }} />
        <h3 className="text-sm font-semibold text-darknavy">Cash Movements</h3>
        {history.data && <p className="text-sm text-darknavy">Balance before this period: {money(history.data.openingBalance)}</p>}
        <HistoryTable
          wrapIndex={3}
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
        <div className="flex items-center justify-between gap-3 text-sm">
          <button type="button" disabled={historyPage <= 1 || history.isFetching} className={moduleHeaderActionClassNames.secondary} onClick={() => setHistoryPage((page) => page - 1)}>Previous</button>
          <span>Page {historyPage} of {history.data?.pagination.totalPages ?? 1}</span>
          <button type="button" disabled={!history.data || historyPage >= history.data.pagination.totalPages || history.isFetching} className={moduleHeaderActionClassNames.secondary} onClick={() => setHistoryPage((page) => page + 1)}>Next</button>
        </div>
        <h3 className="text-sm font-semibold text-darknavy">Activity Log</h3>
        <HistoryTable wrapIndex={3} isLoading={history.isFetching} empty="No lifecycle events in this period." headers={["Date and Time", "Action", "By", "Description"]}
          rows={(history.data?.events ?? []).map((event) => [event.id, dateTime(event.createdAt), event.action.replaceAll("_", " "), event.actorName, event.description])} />
        </div>
      )}

      <AppDialog
        isOpen={action !== null}
        iconTone={action ? FundLifecycleActionIconTones[action] : undefined}
        title={action ? ActionTitles[action] : ""}
        description={action ? descriptions[action] : ""}
        confirmLabel="Confirm"
        tone={action === "close" || action === "initiateClosure" || action === "suspend" ? "warning" : "default"}
        isPending={isPending}
        maxWidthClassName="max-w-lg"
        onCancel={() => {
          if (!isPending) setAction(null);
        }}
        onConfirm={confirm}
        isConfirmDisabled={action === "turnover" && turnoverSheets.length === 0}
        content={
          <div className="grid gap-3 text-left">
            {action === "turnover" && turnoverSheets.length === 0 && (
              <p role="alert" className="text-sm text-coralpink">{FundTurnoverNoSheetMessage}</p>
            )}
            {action === "turnover" && turnoverSheets.length > 0 && (
              <FormField label="Turnover Count Sheet" required>
                <AppAdvancedDropdown
                  value={countSheetId}
                  options={turnoverSheets.map((sheet) => ({ value: sheet.id, name: `${sheet.sheetNo} · ${dateTime(sheet.countedAt)}` }))}
                  emptyMessage="Approve a Turnover count sheet that names the incoming custodian first."
                  onChange={(value) => setCountSheetId(String(value ?? ""))}
                />
              </FormField>
            )}
            <FormField label="Remarks">
              <AppLimitedTextarea value={remarks} maxLength={500} onChange={(event) => setRemarks(event.target.value)} />
            </FormField>
          </div>
        }
      />
    </div>
  );
}

function HistoryTable({
  headers,
  rows,
  empty,
  isLoading,
  numericFrom,
  wrapIndex,
}: {
  headers: string[];
  rows: Array<[string, ...React.ReactNode[]]>;
  empty: string;
  isLoading: boolean;
  numericFrom?: number;
  wrapIndex?: number;
}) {
  const align = (index: number) =>
    `${numericFrom !== undefined && index >= numericFrom ? "text-right tabular-nums" : ""} ${index === wrapIndex ? "min-w-48 whitespace-normal break-words" : "whitespace-nowrap"}`;
  return (
    <div className="min-w-0 overflow-x-auto rounded-lg border border-darknavy/10">
      <table className="w-full">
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
