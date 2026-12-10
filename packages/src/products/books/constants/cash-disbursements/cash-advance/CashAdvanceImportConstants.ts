import type {
  CashAdvanceQuickEntryApplyField,
  CashAdvanceQuickEntryImportColumn,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceQuickEntryTypes";

/** Matches the backend `POST /cash-disbursements/cash-advance/quick-entry` limit. */
export const CashAdvanceQuickEntryMaxRows = 50;

export const CashAdvanceQuickEntryInitialRows = 5;

export const CashAdvanceQuickEntryTemplateFileName = "cash-advance-quick-entry-template.xlsx";

/** Template and upload columns. Names or codes are accepted for lookups; dates use YYYY-MM-DD. */
export const CashAdvanceQuickEntryImportColumns: CashAdvanceQuickEntryImportColumn[] = [
  { id: "cashAdvanceTypeId", label: "Cash Advance Type", aliases: ["catype", "type", "cashadvancetypecode"] },
  { id: "requestorCode", label: "Requestor", aliases: ["requestorname", "requestorcode", "requestedby"] },
  { id: "recipientCode", label: "Advance Recipient", aliases: ["recipient", "employee", "employeecode", "employeename", "advancerecipientcode"] },
  { id: "amount", label: "Amount", aliases: ["cashadvanceamount", "requestedamount"] },
  { id: "documentDate", label: "CA Date", aliases: ["date", "documentdate", "cadate"] },
  { id: "dateNeeded", label: "Date Needed", aliases: ["dateneededat"] },
  { id: "expectedEventDate", label: "Expected Event Date", aliases: ["expectedarrivaldate", "expectedcompletiondate"] },
  { id: "responsibilityCenter", label: "Responsibility Center", aliases: ["costcenter", "rc"] },
  { id: "projectName", label: "Project", aliases: ["projectname", "projectcode"] },
  { id: "paymentMethod", label: "Payment Method", aliases: ["paymenttype"] },
  { id: "fromBankId", label: "From Bank", aliases: ["bank", "frombank", "fromaccountno"] },
  { id: "toBank", label: "To Bank" },
  { id: "toAccountNo", label: "To Account No.", aliases: ["toaccountnumber"] },
  { id: "particulars", label: "Particulars" },
  { id: "remarks", label: "Remarks" },
];

export const CashAdvanceQuickEntryApplyFieldOptions: { name: string; value: CashAdvanceQuickEntryApplyField }[] = [
  { name: "Cash Advance Type", value: "cashAdvanceTypeId" },
  { name: "Requestor", value: "requestorCode" },
  { name: "CA Date", value: "documentDate" },
  { name: "Date Needed", value: "dateNeeded" },
  { name: "Responsibility Center", value: "responsibilityCenter" },
  { name: "Project", value: "projectName" },
  { name: "Payment Method", value: "paymentMethod" },
  { name: "From Bank", value: "fromBankId" },
];
