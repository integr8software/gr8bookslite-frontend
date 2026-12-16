import { isCashPaymentClassification } from "@gr8books/frontend/products/books/data/financial-setup/payment-methods/PaymentTypeData";
import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import { formatDate } from "@gr8books/frontend/shared/utils/date.util";

/** Fields shared by the OR, CR, AR, and Provisional Receipt form values. */
export type ReceiptCustomizedReportValues = {
  receiptNo: string;
  receiptDate: string;
  referenceNo: string;
  customerName: string;
  partyCode: string;
  paymentType: string;
  paymentClassification: string;
  bankName: string;
  checkNo: string;
  checkDate: string;
  status: string;
  remarks: string;
  lineEntries: Array<{ collectionType: string; referenceNo?: string }>;
};

const ReceiptReportRowCount = 7;
const BlankLogoImageUrl = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

const Units = [
  "", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen",
];
const Tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const Scales = ["", "thousand", "million", "billion"];

function formatReceiptReportAmount(amount: number) {
  return amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function convertHundreds(value: number) {
  const words: string[] = [];
  const hundreds = Math.floor(value / 100);
  const remainder = value % 100;
  if (hundreds > 0) words.push(`${Units[hundreds]} hundred`);
  if (remainder > 0 && remainder < 20) words.push(Units[remainder]);
  if (remainder >= 20) {
    const unit = remainder % 10;
    words.push(unit ? `${Tens[Math.floor(remainder / 10)]} ${Units[unit]}` : Tens[Math.floor(remainder / 10)]);
  }
  return words.join(" ");
}

function numberToWords(value: number) {
  if (value === 0) return "zero";
  const chunks: string[] = [];
  let remaining = Math.floor(value);
  let scaleIndex = 0;
  while (remaining > 0) {
    const chunk = remaining % 1000;
    if (chunk > 0) {
      const scale = Scales[scaleIndex];
      chunks.unshift(scale ? `${convertHundreds(chunk)} ${scale}` : convertHundreds(chunk));
    }
    remaining = Math.floor(remaining / 1000);
    scaleIndex += 1;
  }
  return chunks.join(" ");
}

/** Same wording as the earlier receipt previews, e.g. "One Thousand And 50 / 100". */
export function formatReceiptAmountInWords(amount: number) {
  if (!Number.isFinite(amount) || amount <= 0) return "-";
  const roundedAmount = Math.round(amount * 100) / 100;
  const wholePesos = Math.floor(roundedAmount);
  const centavos = Math.round((roundedAmount - wholePesos) * 100);
  const pesoWords = numberToWords(wholePesos).replace(/\b\w/g, (character) => character.toUpperCase());
  return `${pesoWords} And ${centavos.toString().padStart(2, "0")} / 100`;
}

function createReceiptReportItems(values: ReceiptCustomizedReportValues, receiptAmount: number) {
  const populatedRows = values.lineEntries
    .filter((entry) => entry.collectionType || entry.referenceNo)
    .map((entry, index) => ({
      particulars: entry.collectionType || entry.referenceNo || "-",
      amount: formatReceiptReportAmount(index === 0 ? receiptAmount : 0),
    }));
  const rows = populatedRows.length
    ? populatedRows
    : [{ particulars: "", amount: formatReceiptReportAmount(receiptAmount) }];

  while (rows.length < ReceiptReportRowCount) rows.push({ particulars: "", amount: "" });
  return rows.slice(0, ReceiptReportRowCount);
}

/**
 * Maps a receipt to the bindings used by the Customized Reports receipt layout.
 * receiptAmount comes from the module's own totals helper.
 */
export function createReceiptCustomizedReportData(
  values: ReceiptCustomizedReportValues,
  receiptAmount: number,
  reportTitle: string,
  company?: WorkspaceCompanyRecord,
) {
  const isCheckPayment = values.paymentType.toLowerCase().includes("check");

  return {
    companyName: company?.name || "",
    companyAddress: company?.address || "",
    vatRegTin: company?.tin ? `VAT REG TIN: ${company.tin}` : "",
    telephoneNo: company?.contactNumber ? `Telephone No: ${company.contactNumber}` : "",
    companyEmail: company?.email || "",
    // A blank image keeps the browser from showing a broken-image icon when the company has no logo.
    logoImageUrl: company?.logoUrl || BlankLogoImageUrl,
    reportTitle,
    documentNo: values.receiptNo,
    documentDate: formatDate(values.receiptDate || new Date()),
    status: values.status,
    partyName: values.customerName,
    partyCode: values.partyCode,
    address: "",
    tin: "",
    businessStyle: "",
    amountInWords: formatReceiptAmountInWords(receiptAmount),
    totalAmount: formatReceiptReportAmount(receiptAmount),
    cashAmount: formatReceiptReportAmount(isCashPaymentClassification(values.paymentClassification) ? receiptAmount : 0),
    checkAmount: formatReceiptReportAmount(isCheckPayment ? receiptAmount : 0),
    paymentType: values.paymentType,
    checkNo: values.checkNo,
    bankName: values.bankName,
    checkDate: values.checkDate ? formatDate(values.checkDate) : "",
    referenceNo: values.referenceNo,
    purpose: values.remarks || values.lineEntries.find((entry) => entry.collectionType.trim())?.collectionType || "-",
    remarks: values.remarks,
    items: createReceiptReportItems(values, receiptAmount),
  };
}
