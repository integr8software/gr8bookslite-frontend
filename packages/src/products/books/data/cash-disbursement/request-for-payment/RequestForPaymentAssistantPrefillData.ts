import { createBlankRequestForPaymentItem } from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentData";
import type { RequestForPaymentFormValues } from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import type { AiAssistantRequestForPaymentPrefill } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";
import type { ModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";
import type { DisbursementTypeLookupOption } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeLookupTypes";

/** Disbursement Type option as the RFP line dropdown lists it. */
type DisbursementTypeOption = { id?: string | number; value: string; name?: string; label?: string; accountCode?: unknown; accountTitle?: unknown };

/** Responsibility Center option as the RFP header dropdown lists it (`value` is what the form stores as the code). */
type ResponsibilityCenterOption = { value: string; name?: string; id?: string };

const same = (left: string | undefined, right: string | undefined) =>
  Boolean(left?.trim()) && left?.trim().toLocaleLowerCase() === right?.trim().toLocaleLowerCase();

/**
 * The RFP line's Disbursement Type options (the same lookup as the RFP detail table), shaped for the chat's
 * lines form. `maintenanceTypeId` carries the Disbursement Type id, so the RFP saves the exact type picked.
 */
export function createRequestForPaymentAssistantDisbursementTypeOptions(options: readonly DisbursementTypeLookupOption[]): ModuleChartAccount[] {
  return options.map((option) => ({
    id: option.id,
    maintenanceTypeId: option.id,
    accountName: option.defaultAccountName,
    accountNumber: option.accountCode ?? "",
    accountTitle: option.accountTitle ?? "",
    description: option.description ?? "",
    accountType: option.accountType ?? "",
    accountCategory: option.type,
    statementGroup: "Income Statement",
    statementSection: "",
    normalBalance: "Debit",
    status: "Active",
  }));
}

/**
 * Applies the chat's Request for Payment choices after the Requestor was selected (which already filled the
 * header defaults): Payment Method when chosen, Project, Responsibility Center and the detail lines.
 * A line keeps the Disbursement Type id picked in the chat (from the RFP's own lookup); a line without one
 * takes the id from the form's options by name, as picking it does.
 */
export function applyRequestForPaymentAssistantPrefill(
  values: RequestForPaymentFormValues,
  prefill: AiAssistantRequestForPaymentPrefill,
  context: {
    paymentType?: { id: string; paymentType: string };
    disbursementTypeOptions: readonly DisbursementTypeOption[];
    responsibilityCenters: readonly ResponsibilityCenterOption[];
  },
): RequestForPaymentFormValues {
  const center = prefill.responsibilityCenterName?.trim()
    ? context.responsibilityCenters.find(
        (option) =>
          same(option.id, prefill.responsibilityCenterId) ||
          same(option.value, prefill.responsibilityCenterCode) ||
          same(option.name, prefill.responsibilityCenterName),
      )
    : undefined;
  const centerName = center ? center.name ?? prefill.responsibilityCenterName ?? "" : "";
  const headerPayee = { partyCode: values.partyCode, partyName: values.partyName, remarks: values.remarks };
  const items = (prefill.expenseLines ?? [])
    .filter((line) => line.disbursementType.trim() && Number.isFinite(line.amount) && line.amount > 0)
    .map((line) => {
      const option = context.disbursementTypeOptions.find((candidate) =>
        [candidate.value, candidate.name, candidate.label].some((value) => same(value, line.disbursementType)),
      );
      return {
        ...createBlankRequestForPaymentItem(headerPayee),
        disbursementType: option?.value ?? line.disbursementType,
        disbursementTypeId: line.disbursementTypeId || (option?.id ? String(option.id) : undefined),
        accountCode: (option?.accountCode as string) || line.accountCode,
        accountTitle: (option?.accountTitle as string) || line.accountName,
        particulars: line.particulars.trim() || values.remarks,
        amount: line.amount.toFixed(2),
        responsibilityCenterCode: center?.value ?? "",
        responsibilityCenterName: centerName,
      };
    });

  return {
    ...values,
    // Same as choosing a Payment Method in the form: bank details belong to the previous method.
    ...(context.paymentType && context.paymentType.id !== values.paymentTypeId
      ? {
          paymentTypeId: context.paymentType.id,
          paymentTypeName: context.paymentType.paymentType,
          bankId: "",
          bankAccountNo: "",
          bankName: "",
          toBank: "",
          toAccountNo: "",
        }
      : {}),
    projectCode: prefill.projectCode?.trim() || values.projectCode,
    projectName: prefill.projectName?.trim() || values.projectName,
    ...(center ? { responsibilityCenter: centerName, responsibilityCenterCode: center.value } : {}),
    items: items.length ? items : values.items,
  };
}
