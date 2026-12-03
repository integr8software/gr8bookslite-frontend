"use client";

import { useMemo, useState } from "react";
import { useFundBalance } from "@gr8books/frontend/products/books/hooks/financial-maintenance/fund-maintenance/useFundBalance";
import { useFundOptions } from "@gr8books/frontend/products/books/hooks/financial-maintenance/fund-maintenance/useFundOptions";
import type { FundReference, FundOptionsQuery } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { TransactionField, TransactionReadOnlyFieldClassName } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";

type FundVoucherFieldsProps = {
  classification: "PETTY_CASH" | "REVOLVING_FUND";
  fundId: string;
  fundCode: string;
  fundName: string;
  custodianName: string;
  currency: string;
  isReadonly: boolean;
  error?: string;
  /** Called with the picked fund, or null when the fund is cleared. */
  onSelect: (fund: FundReference | null) => void;
  /** The live balance line is for spending documents; a count shows its own reconciliation. */
  showBalance?: boolean;
  /** Fund statuses that can be picked (active only by default). */
  statuses?: FundOptionsQuery["statuses"];
  /** "Add Fund" action in the Fund Name dropdown, shown only when the caller allows it. */
  addFundAction?: { label: string; onClick: () => void };
  /** Lets the user pick the custodian first; Fund Name and Fund Custodian then filter each other (PCV, decision 2026-12-01). */
  selectableCustodian?: boolean;
};

const FundLabels = { PETTY_CASH: "Petty Cash Fund", REVOLVING_FUND: "Revolving Fund" } as const;
const SavedCustodianValue = "__saved-custodian";

/**
 * Fund Name, Fund Custodian and the fund's live balance for a PCV or RF (decision 2026-11-28).
 * Only active funds of the classification can be picked; the custodian always comes from the fund.
 * With `selectableCustodian`, picking a custodian narrows Fund Name to their funds and selects their only fund.
 */
export function FundVoucherFields({
  classification,
  fundId,
  fundCode,
  fundName,
  custodianName,
  currency,
  isReadonly,
  error,
  onSelect,
  showBalance = true,
  statuses,
  addFundAction,
  selectableCustodian = false,
}: FundVoucherFieldsProps) {
  const branchUnitId = useAppStore((state) => state.activeBranchId);
  const { funds } = useFundOptions({ classification, branchUnitId, ...(statuses ? { statuses } : {}) }, !isReadonly);
  const { balance } = useFundBalance(showBalance && fundId ? fundId : undefined);
  const [custodianFilter, setCustodianFilter] = useState("");
  const label = FundLabels[classification];
  const selectedFund = funds.find((fund) => fund.id === fundId);
  // A saved fund that is no longer listed keeps its custodian visible under a placeholder value.
  const custodianValue = selectedFund?.custodian.id ?? (fundId ? SavedCustodianValue : custodianFilter);
  const isCustodianPickable = selectableCustodian && !isReadonly;

  const options = useMemo(() => {
    const visibleFunds = isCustodianPickable && custodianValue ? funds.filter((fund) => fund.custodian.id === custodianValue) : funds;
    // Fund Name on the option, Fund Code below it (both searchable).
    const list = visibleFunds.map((fund) => ({ value: fund.id, name: fund.fundName, description: fund.fundCode }));
    // Keep a saved fund visible even if it is no longer active.
    if (fundId && !list.some((option) => option.value === fundId)) list.unshift({ value: fundId, name: fundName || fundCode, description: fundCode });
    return list;
  }, [funds, fundId, fundCode, fundName, isCustodianPickable, custodianValue]);

  const custodianOptions = useMemo(() => {
    if (!isCustodianPickable) return [];
    if (fundId) return [{ value: custodianValue, name: selectedFund?.custodian.name ?? custodianName }];
    const byId = new Map(funds.map((fund) => [fund.custodian.id, fund.custodian.name]));
    return [...byId].map(([value, name]) => ({ value, name })).sort((a, b) => a.name.localeCompare(b.name));
  }, [isCustodianPickable, fundId, custodianValue, selectedFund, custodianName, funds]);

  function handleCustodianChange(value: string) {
    setCustodianFilter(value);
    if (!value) return onSelect(null);
    const custodianFunds = funds.filter((fund) => fund.custodian.id === value);
    if (custodianFunds.length === 1) return onSelect(custodianFunds[0]);
    if (fundId && selectedFund?.custodian.id !== value) onSelect(null);
  }

  return (
    <>
      <div className="min-w-0">
        <TransactionField compact label="Fund Name" error={error} isRequired>
          <AppAdvancedDropdown
            value={fundId}
            options={options}
            readOnly={isReadonly}
            placeholder={isReadonly ? "" : `Select ${label}`}
            searchPlaceholder={`Search ${label}`}
            emptyMessage={`No ${statuses ? "" : "active "}${label.toLowerCase()} found.`}
            addAction={isReadonly ? undefined : addFundAction}
            onChange={(value) => {
              const fund = funds.find((item) => item.id === String(value ?? "")) ?? null;
              if (fund) setCustodianFilter(fund.custodian.id);
              onSelect(fund);
            }}
          />
        </TransactionField>
      </div>
      <div className="min-w-0">
        <TransactionField compact controlId={`${classification}-custodian`} label="Fund Custodian">
          {isCustodianPickable ? (
            <AppAdvancedDropdown
              id={`${classification}-custodian`}
              value={custodianValue}
              options={custodianOptions}
              placeholder="Select Fund Custodian"
              searchPlaceholder="Search Fund Custodian"
              emptyMessage="No custodian of an active fund found."
              onChange={(value) => handleCustodianChange(String(value ?? ""))}
            />
          ) : (
            <input id={`${classification}-custodian`} value={custodianName} readOnly className={TransactionReadOnlyFieldClassName} />
          )}
        </TransactionField>
      </div>
      {balance ? (
        <p className="text-xs text-darknavy/70">
          Available for Disbursement <span className="font-semibold tabular-nums text-darknavy">{formatCurrency(balance.availableAmount, currency)}</span>
          {" · "}Authorized Fund <span className="tabular-nums">{formatCurrency(balance.authorizedAmount, currency)}</span>
          {/* Decision 2026-12-02: a released fund check is not spendable until it is Cleared in Cash and Check Release. */}
          {balance.unencashedCheckAmount > 0 ? (
            <span className="block text-coralpink">
              <span className="font-semibold tabular-nums">{formatCurrency(balance.unencashedCheckAmount, currency)}</span> is in checks not yet
              cleared. Mark them Cleared in Cash and Check Release to make it available.
            </span>
          ) : null}
        </p>
      ) : null}
    </>
  );
}
