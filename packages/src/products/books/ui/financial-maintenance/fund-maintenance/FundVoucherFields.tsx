"use client";

import { useMemo } from "react";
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
};

const FundLabels = { PETTY_CASH: "Petty Cash Fund", REVOLVING_FUND: "Revolving Fund" } as const;

/**
 * Fund Name, read-only Fund Custodian and the fund's live balance for a PCV or RF (decision 2026-11-28).
 * Only active funds of the classification can be picked; the custodian always comes from the fund.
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
}: FundVoucherFieldsProps) {
  const branchUnitId = useAppStore((state) => state.activeBranchId);
  const { funds } = useFundOptions({ classification, branchUnitId, ...(statuses ? { statuses } : {}) }, !isReadonly);
  const { balance } = useFundBalance(showBalance && fundId ? fundId : undefined);
  const label = FundLabels[classification];
  const options = useMemo(() => {
    const list = funds.map((fund) => ({ value: fund.id, name: `${fund.fundCode} – ${fund.fundName}` }));
    // Keep a saved fund visible even if it is no longer active.
    if (fundId && !list.some((option) => option.value === fundId)) list.unshift({ value: fundId, name: `${fundCode} – ${fundName}` });
    return list;
  }, [funds, fundId, fundCode, fundName]);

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
            onChange={(value) => onSelect(funds.find((fund) => fund.id === String(value ?? "")) ?? null)}
          />
        </TransactionField>
      </div>
      <div className="min-w-0">
        <TransactionField compact controlId={`${classification}-custodian`} label="Fund Custodian">
          <input id={`${classification}-custodian`} value={custodianName} readOnly className={TransactionReadOnlyFieldClassName} />
        </TransactionField>
      </div>
      {balance ? (
        <p className="text-xs text-darknavy/70">
          Available for Disbursement <span className="font-semibold tabular-nums text-darknavy">{formatCurrency(balance.availableAmount, currency)}</span>
          {" · "}Authorized Fund <span className="tabular-nums">{formatCurrency(balance.authorizedAmount, currency)}</span>
        </p>
      ) : null}
    </>
  );
}
