import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import type { Content, TableCell, TDocumentDefinitions } from "pdfmake/interfaces";
import { formatAccountsPayableVoucherAmountInWords } from "@/app/src/data/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import { calculatePettyCashVoucherTotals, getPettyCashVoucherReportParticulars } from "@/app/src/data/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherData";
import type { PettyCashVoucherFormValues } from "@/app/src/types/modules/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import type { FormSignatoryRow } from "@/app/src/types/modules/system-administration/form-signatory/FormSignatoryTypes";
import type { WorkspaceCompanyRecord } from "@/app/src/types/workspace/WorkspaceCompanyTypes";
import { formatCurrency } from "@/app/src/utils/currency.util";
import { formatDate } from "@/app/src/utils/date.util";
import { fetchImageAsDataUrl } from "@/app/src/utils/image.util";

pdfMake.addVirtualFileSystem(pdfFonts);

const navy = "#172342";
const paleBlue = "#E8F3FF";
const line = "#CBDDF0";
const money = (value: string | number, currency: string) => formatCurrency(Number(String(value).replace(/,/g, "")) || 0, currency);
const valueCell = (text: string): TableCell => ({ text: text || "", margin: [3, 3, 3, 3] });
const labelCell = (text: string): TableCell => ({ text, bold: true, fillColor: paleBlue, margin: [3, 3, 3, 3] });

export async function openPettyCashVoucherPdf(
  values: PettyCashVoucherFormValues,
  signatories: FormSignatoryRow[] = [],
  company?: WorkspaceCompanyRecord,
  vatOptions: AppAdvancedDropdownOption[] = [],
) {
  const pdfWindow = window.open("", "_blank");
  try {
    const logoDataUrl = company?.logoUrl ? await fetchImageAsDataUrl(company.logoUrl) : undefined;
    await pdfMake.createPdf(createPettyCashVoucherPdfDefinition(values, signatories, company, vatOptions, logoDataUrl)).open(pdfWindow);
  } catch (error) {
    pdfWindow?.close();
    throw error;
  }
}

function createPettyCashVoucherPdfDefinition(
  values: PettyCashVoucherFormValues,
  signatories: FormSignatoryRow[],
  company?: WorkspaceCompanyRecord,
  vatOptions: AppAdvancedDropdownOption[] = [],
  logoDataUrl?: string,
): TDocumentDefinitions {
  const currency = values.currency || "PHP";
  const totals = calculatePettyCashVoucherTotals(values.items);
  const info = (rows: [string, string][]): Content => ({
    table: { widths: [95, "*"], body: rows.map(([label, value]) => [labelCell(label), valueCell(value)]) },
    layout: { hLineColor: () => line, vLineColor: () => line },
  });
  const rows: TableCell[][] = values.items.map((item, index) => [
    String(index + 1), formatDate(item.date), item.supplierName || "",
    item.particulars.trim() || values.remarks.trim() || "",
    money(item.grossAmount, currency), vatOptions.find((option) => option.value === item.vatType)?.name || item.vatType || "", item.vatPercent,
    money(item.vatAmount, currency), item.ewtCode, item.ewtPercent,
    money(item.ewtAmount, currency), money(item.netAmount, currency),
  ].map((text, column) => ({ text, alignment: column >= 4 && [4, 6, 7, 9, 10, 11].includes(column) ? "right" : "left" })));
  const signatoryLabels = ["Prepared by", "Checked by", "Approved by"];
  const signatoryContent: Content = {
    columns: signatoryLabels.map((label, index) => {
      const row = signatories.find((item) => item.label.toLowerCase().startsWith(label.split(" ")[0].toLowerCase())) ?? signatories[index];
      return {
        width: "*",
        stack: [
          { text: `${label}:`, bold: true },
          { text: " ", margin: [0, 15, 0, 0] },
          { text: row?.name || " ", bold: true, decoration: "overline" as const },
          { text: row?.position || " " },
        ],
      };
    }),
    columnGap: 15,
    margin: [0, 16, 0, 0],
  };
  return {
    pageSize: "A4",
    pageOrientation: "portrait",
    pageMargins: [26, 28, 26, 28],
    defaultStyle: { font: "Roboto", fontSize: 8, color: navy },
    content: [
      {
        columns: [
          logoDataUrl ? { image: logoDataUrl, fit: [130, 48], width: 150 } : { text: company?.name || "Company", bold: true, fontSize: 17, color: "#1D4E88", width: 150 },
          { stack: [
            { text: company?.name || "Company name", bold: true, fontSize: 11, alignment: "right" },
            { text: company?.address ? `Address ${company.address}` : "", alignment: "right" },
            { text: company?.tin ? `VAT REG TIN: ${company.tin}` : "", alignment: "right" },
            { text: company?.contactNumber ? `Tel: ${company.contactNumber}` : "", alignment: "right" },
            { text: company?.email ? `Email: ${company.email}` : "", alignment: "right" },
            { text: company?.website || "", alignment: "right" },
          ] },
        ],
        margin: [0, 0, 0, 14],
      },
      { canvas: [{ type: "line", x1: 0, y1: 0, x2: 543, y2: 0, lineColor: navy, lineWidth: 0.7 }] },
      {
        columns: [
          { text: "PETTY CASH VOUCHER", bold: true, fontSize: 21, margin: [0, 13, 0, 13] },
          { width: 220, table: { widths: [70, "*"], body: [
            [labelCell("PCV No."), valueCell(values.transactionNo)],
            [labelCell("PCV Date"), valueCell(formatDate(values.documentDate))],
            [labelCell("Status"), valueCell(values.status)],
            [labelCell("Reference"), valueCell(getPettyCashVoucherReportParticulars(values))],
          ] }, layout: { hLineColor: () => line, vLineColor: () => line } },
        ],
        columnGap: 20,
        margin: [0, 12, 0, 15],
      },
      { columns: [
        { width: "*", stack: [
          { text: "PAYEE / CLAIMANT INFORMATION", bold: true, fillColor: paleBlue, margin: [5, 5, 5, 5] },
          info([["Party/Requestor Name", values.partyName], ["Responsibility Center", values.responsibilityCenter], ["Project", values.projectName], ["Particulars", getPettyCashVoucherReportParticulars(values)], ["Remarks", values.remarks]]),
        ] },
        { width: "*", stack: [
          { text: "PETTY CASH FUND INFORMATION", bold: true, fillColor: paleBlue, margin: [5, 5, 5, 5] },
          info([["Petty Cash Fund", values.accountTitle || values.accountCode], ["Currency", currency], ["Exchange Rate", values.exchangeRate]]),
        ] },
      ], columnGap: 12, margin: [0, 0, 0, 15] },
      { table: {
        headerRows: 1,
        widths: [10, 43, 90, "*", 48, 35, 30, 48, 39, 30, 48, 50],
        body: [
          ["No.", "Date", "Supplier / Payee Name", "Particulars", "Gross Amount", "VAT Type", "VAT Rate", "VAT Amount", "EWT Code", "EWT Rate", "EWT Amount", "Net of VAT"]
            .map((text) => ({ text, bold: true, fillColor: paleBlue })),
          ...rows,
          [
            { text: "TOTAL", colSpan: 4, alignment: "right", bold: true, fillColor: paleBlue }, "", "", "",
            { text: formatCurrency(totals.grossAmount, currency), alignment: "right", bold: true, fillColor: paleBlue }, "", "",
            { text: formatCurrency(totals.vatAmount, currency), alignment: "right", bold: true, fillColor: paleBlue }, "", "",
            { text: formatCurrency(totals.ewtAmount, currency), alignment: "right", bold: true, fillColor: paleBlue },
            { text: formatCurrency(totals.netAmount, currency), alignment: "right", bold: true, fillColor: paleBlue },
          ],
        ],
      }, fontSize: 6, layout: { hLineColor: () => line, vLineColor: () => line }, margin: [0, 0, 0, 15] },
      { columns: [
        { width: "*", stack: [
          { text: "Amount in Words:", bold: true },
          { text: formatAccountsPayableVoucherAmountInWords(totals.grossAmount, currency), margin: [0, 4, 0, 0] },
        ] },
        { width: 215, table: { widths: ["*", 75], body: [
          [valueCell("Gross Amount"), valueCell(formatCurrency(totals.grossAmount, currency))],
          [valueCell("VAT Amount"), valueCell(formatCurrency(totals.vatAmount, currency))],
          [valueCell("EWT Amount"), valueCell(formatCurrency(totals.ewtAmount, currency))],
          [labelCell("Cash Released"), { text: formatCurrency(totals.disburseAmount, currency), bold: true, fillColor: paleBlue, margin: [3, 3, 3, 3] }],
        ] }, layout: { hLineColor: () => line, vLineColor: () => line } },
      ], columnGap: 20 },
      signatoryContent,
    ],
  };
}
