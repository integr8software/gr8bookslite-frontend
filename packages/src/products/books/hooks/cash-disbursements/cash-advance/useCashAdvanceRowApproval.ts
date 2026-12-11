import { getCashAdvanceRecipientLine } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceData";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchCashAdvanceById } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceApi";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import { validateCashAdvanceRowApprovals } from "@gr8books/frontend/products/books/validations/cash-disbursements/cash-advance/CashAdvanceValidation";
import type { CashAdvanceItem, CashAdvanceRowApprovalState } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";

export function useCashAdvanceRowApproval({ referenceId, enabled, items, approvalAmountEnabled, disabled = false }: {
  approvalAmountEnabled?: boolean;
  referenceId?: string;
  enabled: boolean;
  items?: CashAdvanceItem[];
  disabled?: boolean;
}) {
  const [entered, setEntered] = useState<Record<string, string>>({});
  const query = useQuery({
    queryKey: CashAdvanceQueryKeys.record(referenceId ?? ""),
    queryFn: () => fetchCashAdvanceById(referenceId!),
    enabled: enabled && Boolean(referenceId) && items === undefined,
  });
  // One Advance Recipient per Cash Advance: its approval row ID is the Cash Advance ID.
  const rows = items ?? (query.data?.formValues ? [getCashAdvanceRecipientLine(query.data.formValues, query.data.id)] : []);
  const amountApprovalEnabled = approvalAmountEnabled ?? query.data?.approvalAmountEnabled ?? false;
  const amounts = Object.fromEntries(rows.map((row) => [row.id, (entered[`${referenceId}:${row.id}`] ?? row.approvedAmount ?? row.amount).replaceAll(",", "").trim()]));
  const validation = validateCashAdvanceRowApprovals(rows, amounts);
  const error = !enabled ? undefined
    : query.isError && items === undefined ? "Unable to load Cash Advance employees. Reopen the approval to try again."
    : amountApprovalEnabled ? validation.error : undefined;
  const rowApproval: CashAdvanceRowApprovalState = {
    amounts, errors: validation.errors, disabled,
    onChange: (id, value) => setEntered((current) => ({ ...current, [`${referenceId}:${id}`]: value })),
  };
  return {
    approvalAmountEnabled: amountApprovalEnabled,
    rows, rowApproval, error, isLoading: enabled && items === undefined && query.isFetching,
    cashAdvanceRows: rows.map((row) => ({ detailId: row.id, approvedAmount: amounts[row.id] })),
    reset: () => setEntered({}),
  };
}
