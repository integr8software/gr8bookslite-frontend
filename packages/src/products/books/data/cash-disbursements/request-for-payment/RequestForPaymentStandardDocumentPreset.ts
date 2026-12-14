import type {
  CustomizeReportField,
  CustomizeReportLayout,
  CustomizeReportTableSetup,
} from "@gr8books/frontend/products/books/types/system-administration/customized-reports/CustomizeReportTypes";
import { PettyCashVoucherStandardDocumentPreset } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherStandardDocumentPreset";

// Request for Payment uses the same standard document layout as the other cash disbursement
// vouchers (Petty Cash Voucher), relabelled for a payment request.
const layout = PettyCashVoucherStandardDocumentPreset;

const RequestForPaymentNotes =
  "1. Supporting documents must be attached to this request.\n2. Payment is subject to company policies and approval.\n3. This is a system generated document. No signature is required if electronically approved.";

function relabel(field: CustomizeReportField, text: string): CustomizeReportField {
  return field.value !== undefined ? { ...field, value: text, label: text } : { ...field, label: text };
}

function toRequestForPaymentField(field: CustomizeReportField): CustomizeReportField {
  switch (field.id) {
    case "pcv-no-label":
      return relabel(field, "RFP No.");
    case "documentNo":
      return relabel(field, "RFP No.");
    case "pcv-date-label":
      return relabel(field, "RFP Date");
    case "documentDate":
      return relabel(field, "RFP Date");
    case "payee-heading":
      return relabel(field, "PAYEE INFORMATION");
    case "payee-name-label":
      return relabel(field, "Payee Name");
    case "partyName":
      return relabel(field, "Payee Name");
    case "fund-heading":
      return relabel(field, "PAYMENT INFORMATION");
    case "fund-label":
      return relabel(field, "Date Needed");
    case "pettyCashFund":
      return { ...field, id: "dateNeeded", label: "Date Needed", binding: "dateNeeded" };
    case "gross-label":
      return { ...relabel(field, "Gross Amount"), visible: false };
    case "less-vat-label":
      return { ...relabel(field, "Value Added Tax"), visible: false };
    case "less-ewt-label":
      return { ...relabel(field, "Less: Expanded Withholding Tax"), visible: false };
    case "totalGrossAmount":
    case "totalVatAmount":
    case "totalEwtAmount":
      return { ...field, visible: false };
    case "net-amount-label":
      return { ...relabel(field, "Total Amount"), y: 437 };
    case "totalNetAmount":
      return { ...field, id: "totalEnteredAmount", label: "Total Amount", binding: "totalEnteredAmount", y: 437 };
    case "amountInWords":
      return { ...field, binding: "enteredAmountInWords" };
    case "prepared-label":
      return relabel(field, "Requested by:");
    case "preparedBy":
      return relabel(field, "Requested by");
    case "notes":
      return { ...field, value: RequestForPaymentNotes };
    default:
      return field;
  }
}

const columns: CustomizeReportTableSetup["columns"] = [
  { key: "lineNo", label: "#", width: 24, visible: true, align: "center", headerAlign: "center" },
  { key: "date", label: "Date", width: 56, visible: true, align: "center", headerAlign: "center" },
  { key: "supplierName", label: "Vendor Name", width: 150, visible: true, align: "left", headerAlign: "center" },
  { key: "disbursementType", label: "Disbursement Type", width: 120, visible: true, align: "left", headerAlign: "center" },
  { key: "particulars", label: "Particulars", width: 196, visible: true, align: "left", headerAlign: "center" },
  { key: "amount", label: "Amount", width: 100, visible: true, align: "right", headerAlign: "center" },
  { key: "grossAmount", label: "Gross Amount", width: 58, visible: false, align: "right", headerAlign: "center" },
  { key: "vatAmount", label: "VAT Amount", width: 52, visible: false, align: "right", headerAlign: "center" },
  { key: "atcCode", label: "EWT Code", width: 46, visible: false, align: "center", headerAlign: "center" },
  { key: "atcAmount", label: "EWT Amount", width: 52, visible: false, align: "right", headerAlign: "center" },
  { key: "netPayableAmount", label: "Net Amount Payable", width: 66, visible: false, align: "right", headerAlign: "center" },
  { key: "costCenter", label: "Responsibility Center", width: 70, visible: false, align: "left", headerAlign: "center" },
];

export const RequestForPaymentStandardDocumentPreset: CustomizeReportLayout = {
  ...layout,
  fields: layout.fields.map(toRequestForPaymentField),
  lines: layout.lines.map((line) => ({ ...line })),
  tableSetup: {
    ...layout.tableSetup!,
    columns,
    footerRow: {
      ...layout.tableSetup!.footerRow!,
      labelColSpan: 5,
      cells: {
        amount: "totalEnteredAmount",
        grossAmount: "totalGrossAmount",
        vatAmount: "totalVatAmount",
        atcAmount: "totalEwtAmount",
        netPayableAmount: "totalNetAmount",
      },
    },
  },
};
