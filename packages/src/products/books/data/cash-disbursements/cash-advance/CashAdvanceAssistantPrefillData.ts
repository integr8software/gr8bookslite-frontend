import { syncCashAdvanceRemarks } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceData";
import type { CashAdvanceFormValues } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";
import type { AiAssistantCashAdvancePrefill } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";

/**
 * Applies the chat's Cash Advance choices to a new Cash Advance: Advance Recipient, Cash Advance Type
 * (and its default Payment Method), amount, purpose, Project and Responsibility Center. The form then
 * maps the type to its Advance Account and loads the recipient's balance and limit, as on a manual pick.
 */
export function applyCashAdvanceAssistantPrefill(
  values: CashAdvanceFormValues,
  prefill: AiAssistantCashAdvancePrefill | null,
): CashAdvanceFormValues {
  if (!prefill?.partyCode.trim()) return values;

  const amount = prefill.amount && Number.isFinite(prefill.amount) && prefill.amount > 0 ? prefill.amount.toFixed(2) : "";
  const paymentMethod = prefill.paymentMethod?.trim();
  const next: CashAdvanceFormValues = {
    ...values,
    partyCode: prefill.partyCode.trim(),
    partyName: prefill.partyName.trim() || values.partyName,
    // Replaced by the backend balance once the recipient's balances load.
    cashAdvanceBalance: "",
    cashAdvanceLimit: "",
    cashAdvanceTypeId: prefill.cashAdvanceTypeId?.trim() || values.cashAdvanceTypeId,
    amount: amount || values.amount,
    projectCode: prefill.projectCode?.trim() || values.projectCode,
    projectName: prefill.projectName?.trim() || values.projectName,
    responsibilityCenter: prefill.responsibilityCenterName?.trim() || values.responsibilityCenter,
    // Same as choosing a Payment Method in the form: bank details belong to the previous method.
    ...(paymentMethod && paymentMethod !== values.paymentMethod
      ? { paymentMethod, fromBankId: "", fromAccountNo: "", toBank: "", toAccountNo: "" }
      : {}),
  };
  const purpose = prefill.purpose?.trim();
  return purpose ? syncCashAdvanceRemarks(next, purpose) : next;
}
