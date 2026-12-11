import {
  createBlankCashVoucherLineEntry,
  ensureCashVoucherLineEntries,
  syncTaxDetailsAmount,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherData";
import type { CashVoucherFormValues, CashVoucherLineEntry } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";
import type { AiAssistantCashVoucherPrefill, AiAssistantDvLine } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";

type AssistantCvLineDefaults = {
  partyCode?: string;
  partyName?: string;
  responsibilityCenter?: string;
  responsibilityCenterId?: string;
};

/**
 * Builds CV detail rows from the chat's lines. Each row gets the fields the CV detail table sets when
 * a Disbursement Type and Gross Amount are entered: type, account, particulars, debit and tax details.
 */
export function createCashVoucherAssistantExpenseLines(
  lines: readonly AiAssistantDvLine[],
  defaults: AssistantCvLineDefaults = {},
): CashVoucherLineEntry[] {
  return lines
    .filter((line) => line.disbursementType.trim() && Number.isFinite(line.amount) && line.amount > 0)
    .map((line) => {
      const responsibilityCenter = defaults.responsibilityCenter ?? "";
      const entry = createBlankCashVoucherLineEntry({
        accountCode: line.accountCode,
        accountName: line.accountName,
        disbursementType: line.disbursementType,
        particulars: line.particulars,
        remarks: line.particulars,
        partyCode: defaults.partyCode ?? "",
        partyName: defaults.partyName ?? "",
        responsibilityCenter,
        responsibilityCenterId: defaults.responsibilityCenterId || undefined,
      });
      const taxDetails = syncTaxDetailsAmount({ ...entry.taxDetails, responsibilityCenter }, line.amount, entry.taxRate);

      return { ...entry, credit: 0, debit: taxDetails.grossAmount, taxDetails };
    });
}

/** Applies the chat's CV choices to a new Cash Voucher: payee, project (also the cost center), RC and detail lines. */
export function applyCashVoucherAssistantPrefill(values: CashVoucherFormValues, prefill: AiAssistantCashVoucherPrefill | null): CashVoucherFormValues {
  if (!prefill) return values;

  const partyCode = prefill.partyCode?.trim() || values.partyCode;
  const partyName = prefill.partyName?.trim() || values.partyName;
  const projectCode = prefill.projectCode?.trim() || "";
  const projectName = prefill.projectName?.trim() || "";
  const centerName = prefill.responsibilityCenterName?.trim() || "";

  return {
    ...values,
    partyCode,
    partyName,
    remarks: prefill.purpose?.trim() || values.remarks,
    // Same fields the Project Name dropdown sets: the project code is also the cost center.
    ...(projectName ? { projectName, projectCode: projectCode || values.projectCode, costCenter: projectCode || values.costCenter } : {}),
    lineEntries: prefill.expenseLines?.length
      ? ensureCashVoucherLineEntries(
          createCashVoucherAssistantExpenseLines(prefill.expenseLines, {
            partyCode,
            partyName,
            responsibilityCenter: centerName,
            responsibilityCenterId: prefill.responsibilityCenterId,
          }),
        )
      : values.lineEntries,
    paymentDetails: { ...values.paymentDetails, payee: partyName || values.paymentDetails.payee },
  };
}

/** AI assistant prefill for a new CashVoucher: sets the amount when the chat did not pick a source document to copy. */
export function applyCashVoucherTransactionPrefill<T extends { amount?: string }>(
  values: T,
  prefill: { sourceReferenceNo?: string },
  { amount }: { amount?: string },
): T {
  return amount && !prefill.sourceReferenceNo ? ({ ...values, amount } as T) : values;
}
