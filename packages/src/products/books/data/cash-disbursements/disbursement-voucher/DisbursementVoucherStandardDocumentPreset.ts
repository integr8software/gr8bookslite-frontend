import type { CustomizeReportField, CustomizeReportLayout } from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import { CashVoucherStandardDocumentPreset } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherStandardDocumentPreset";

export const DisbursementVoucherStandardDocumentPreset: CustomizeReportLayout = {
  ...CashVoucherStandardDocumentPreset,
  fields: CashVoucherStandardDocumentPreset.fields.map((field): CustomizeReportField => {
    if (field.id === "cv-title") return { ...field, value: "DISBURSEMENT VOUCHER", label: "Document Title", binding: "reportTitle" };
    if (field.id === "cv-number-label") return { ...field, value: "DV No.", label: "Voucher No. Label" };
    if (field.id === "cv-number") return { ...field, label: "Voucher No." };
    if (field.id === "cv-words-label") return { ...field, value: "Amount in words:", label: "Amount in Words Label" };
    return field;
  }),
  tableSetup: CashVoucherStandardDocumentPreset.tableSetup
    ? { ...CashVoucherStandardDocumentPreset.tableSetup, columns: CashVoucherStandardDocumentPreset.tableSetup.columns.map((column) => column.key === "lineNo" ? { ...column, label: "No." } : column) }
    : undefined,
};