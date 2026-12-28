"use client";

import { useMemo, useState } from "react";
import { useFundBalance } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundBalance";
import { useFundOptions } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundOptions";
import type { FundReference, FundOptionsQuery } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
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
  onSelect: (fund: FundReference | null) => void;
  showBalance?: boolean;
  statuses?: FundOptionsQuery["statuses"];
  addFundAction?: { label: string; onClick: () => void };
  selectableCustodian?: boolean;
};

const FundLabels = { PETTY_CASH: "Petty Cash Fund", REVOLVING_FUND: "Revolving Fund" } as const;
const SavedCustodianValue = "__saved-custodian";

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
  const { funds, isLoading: isFundLoading, refetch: refetchFunds } = useFundOptions({ classification, branchUnitId, ...(statuses ? { statuses } : {}) }, !isReadonly);
  const { balance } = useFundBalance(showBalance && fundId ? fundId : undefined);
  const [custodianFilter, setCustodianFilter] = useState("");
  const label = FundLabels[classification];
  const selectedFund = funds.find((fund) => fund.id === fundId);
  const custodianValue = selectedFund?.custodian.id ?? (fundId ? SavedCustodianValue : custodianFilter);
  const isCustodianPickable = selectableCustodian && !isReadonly;

  const options = useMemo(() => {
    const visibleFunds = isCustodianPickable && custodianValue ? funds.filter((fund) => fund.custodian.id === custodianValue) : funds;
    const list = visibleFunds.map((fund) => ({ value: fund.id, name: fund.fundName, description: fund.fundCode }));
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
            emptyMessage={isFundLoading ? `Loading ${label} options...` : `No ${statuses ? "" : "active "}${label.toLowerCase()} found.`}
            addAction={isReadonly ? undefined : addFundAction}
            onOpen={() => void refetchFunds()}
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
