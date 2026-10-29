import { calculateCashAdvanceTotal } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceData";
import type { CashAdvanceFormValues } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { FormSignatoryRow } from "@gr8books/frontend/products/books/types/system-administration/form-signatory/FormSignatoryTypes";
import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { formatDate } from "@gr8books/frontend/shared/utils/date.util";

export function createCashAdvanceCustomizedReportData(
  values: CashAdvanceFormValues,
  responsibilityCenterOptions: AppAdvancedDropdownOption[],
  company?: WorkspaceCompanyRecord,
  signatories: FormSignatoryRow[] = [],
) {
  const currency = values.currency || "PHP";
  const total = calculateCashAdvanceTotal(values.items);
  const signatory = (role: string, index: number) =>
    signatories.find((row) => row.label.toLowerCase().startsWith(role)) ?? signatories[index];
  const requested = signatory("requested", 0) ?? signatory("prepared", 0);
  const checked = signatory("checked", 1);
  const approved = signatory("approved", 2);
  const centerName = (value: string) =>
    responsibilityCenterOptions.find((option) => [option.value, option.label, option.name].includes(value))?.name || value;
  const items = values.items.map((item, index) => ({
    lineNo: index + 1,
    expenseCategory: "",
    particulars: item.particulars?.trim() || item.remarks?.trim() || values.remarks.trim(),
    dateNeeded: "",
    amount: formatCurrency(Number(item.amount.replace(/,/g, "")) || 0, currency),
    remarks: item.particulars?.trim() || item.remarks?.trim() || values.remarks.trim(),
  }));

  while (items.length < 5) {
    items.push({ lineNo: items.length + 1, expenseCategory: "", particulars: "", dateNeeded: "", amount: "", remarks: "" });
  }

  return {
    companyName: company?.name || "",
    companyAddress: company?.address || "",
    vatRegTin: company?.tin ? `VAT REG TIN: ${company.tin}` : "",
    telephoneNo: company?.contactNumber ? `Tel: ${company.contactNumber}` : "",
    companyEmail: company?.email ? `Email: ${company.email}` : "",
    companyWebsite: company?.website || "",
    reportTitle: "CASH ADVANCE",
    documentNo: values.transNo,
    documentDate: formatDate(values.documentDate),
    liquidationDate: "",
    status: values.status,
    employeeCode: values.partyCode,
    partyName: values.partyName,
    department: "",
    position: "",
    projectCode: values.projectCode,
    projectName: values.projectName,
    accountTitle: [values.accountCode, values.accountTitle].filter(Boolean).join("  "),
    costCenter: values.costCenter || Array.from(new Set(values.items.map((item) => centerName(item.responsibilityCenter)).filter(Boolean))).join(", "),
    purpose: values.remarks.trim() || "-",
    terms: "1. This cash advance shall be used for the purpose stated above.\n2. All expenses shall be supported with official receipts and liquidated on or before the required liquidation date.\n3. Any unutilized amount shall be returned to the company.\n4. Failure to liquidate on time may result in deduction from salary.",
    totalAmount: formatCurrency(total, currency),
    preparedBy: requested?.name || values.partyName,
    preparedPosition: requested?.position || "",
    verifiedBy: checked?.name || "",
    verifiedPosition: checked?.position || "",
    approvedBy: approved?.name || "",
    approvedPosition: approved?.position || "",
    receivedBy: values.partyName,
    receivedPosition: "Employee",
    requestedDate: formatDate(values.documentDate),
    attachments: values.attachments.length
      ? values.attachments.map((attachment) => attachment.name).join("  •  ")
      : "☐  Itinerary / Quotation       ☐  Booking Confirmation       ☐  Other: _______________",
    items,
  };
}
