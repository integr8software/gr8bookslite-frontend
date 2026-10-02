import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import type { TableCell, TDocumentDefinitions } from "pdfmake/interfaces";
import { formatAccountsPayableVoucherAmountInWords } from "@/app/src/data/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import {
  calculatePettyCashReplenishmentReportTotals,
  getPettyCashReplenishmentParticularsWithRemarksFallback,
  getPettyCashReplenishmentReportEntries,
} from "@/app/src/data/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentData";
import type { PettyCashReplenishmentFormValues } from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { formatCurrency } from "@/app/src/utils/currency.util";
import { formatBusinessDate, formatDate } from "@/app/src/utils/date.util";
import type { FormSignatoryRow } from "@/app/src/types/modules/system-administration/form-signatory/FormSignatoryTypes";
import type { WorkspaceCompanyRecord } from "@/app/src/types/workspace/WorkspaceCompanyTypes";

pdfMake.addVirtualFileSystem(pdfFonts);

export function openPettyCashReplenishmentPdf(
  values: PettyCashReplenishmentFormValues,
  signatories: FormSignatoryRow[] = [],
  company?: WorkspaceCompanyRecord,
) {
  pdfMake.createPdf(createPdfDefinition(values, signatories, company)).open();
}

function createPdfDefinition(
  values: PettyCashReplenishmentFormValues,
  signatories: FormSignatoryRow[],
  company?: WorkspaceCompanyRecord,
): TDocumentDefinitions {
  const generatedAt = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    month: "long",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date());
  const reportEntries = getPettyCashReplenishmentReportEntries(values.entries);
  const totals = calculatePettyCashReplenishmentReportTotals(reportEntries);
  const rows: TableCell[][] = reportEntries.map((entry) => [
    formatBusinessDate(entry.pettyCashDate),
    entry.pettyCashNo,
    entry.supplierName || "",
    entry.disbursementType || "",
    { text: formatCurrency(Number(entry.amount?.replace(/,/g, "")) || 0), alignment: "right" },
    { text: formatCurrency(Number(entry.netAmount?.replace(/,/g, "") ?? entry.amount?.replace(/,/g, "")) || 0), alignment: "right" },
    { text: formatCurrency(Number(entry.vatAmount?.replace(/,/g, "")) || 0), alignment: "right" },
    { text: formatCurrency(Number(entry.ewtAmount?.replace(/,/g, "")) || 0), alignment: "right" },
    getPettyCashReplenishmentParticularsWithRemarksFallback(entry.particulars || entry.remarks, values.remarks),
  ]);
  const totalRow: TableCell[] = [
    { text: "TOTAL", colSpan: 4, alignment: "right", bold: true, fillColor: "#E8F3FF" }, "", "", "",
    { text: formatCurrency(totals.grossAmount, values.currency), alignment: "right", bold: true, fillColor: "#E8F3FF" },
    { text: formatCurrency(totals.netAmount, values.currency), alignment: "right", bold: true, fillColor: "#E8F3FF" },
    { text: formatCurrency(totals.vatAmount, values.currency), alignment: "right", bold: true, fillColor: "#E8F3FF" },
    { text: formatCurrency(totals.ewtAmount, values.currency), alignment: "right", bold: true, fillColor: "#E8F3FF" },
    "",
  ];
  const signatorySlots = ["Prepared by", "Checked by", "Approved by"];
  const signatoryCells: TableCell[] = signatorySlots.map((label, index) => {
    const signatory = signatories.find((row) => row.label.toLowerCase().startsWith(label.split(" ")[0].toLowerCase())) ?? signatories[index];
    return {
      stack: [
        { text: `${label}:`, bold: true, margin: [0, 0, 0, 25] },
        ...(signatory?.signaturePreview
          ? [{ image: signatory.signaturePreview, fit: [130, 28] as [number, number], alignment: "center" as const }]
          : []),
        { canvas: [{ type: "line" as const, x1: 0, y1: 0, x2: 145, y2: 0, lineColor: "#172342", lineWidth: 0.5 }], margin: [0, 0, 0, 3] },
        { text: signatory?.name || "", bold: true },
        { text: signatory?.position || "" },
      ],
      margin: [8, 7, 8, 7],
    } as TableCell;
  });
  return {
    pageSize: "A4",
    pageOrientation: "landscape",
    pageMargins: [32, 32, 32, 44],
    defaultStyle: { font: "Roboto", fontSize: 9, color: "#172342" },
    footer: (currentPage, pageCount) => ({
      columns: [
        { text: `Generated on: ${generatedAt}` },
        { text: `Page ${currentPage} of ${pageCount}`, alignment: "right" },
      ],
      margin: [32, 0, 32, 16],
      fontSize: 8,
    }),
    content: [
      {
        columns: [
          {
            width: 205,
            stack: [
              { text: [{ text: "Gr8Books ", color: "#1D4E88" }, { text: "Neo", color: "#1682C4" }], bold: true, fontSize: 22 },
              { text: "Smart Accounting for a Brighter Business", fontSize: 8 },
            ],
          },
          {
            width: "*",
            stack: [
              { text: company?.name || "Company name", alignment: "center", bold: true, fontSize: 12 },
              { text: company?.address ? `Address ${company.address}` : "", alignment: "center" },
              { text: company?.tin ? `VAT REG TIN: ${company.tin}` : "", alignment: "center" },
              { text: company?.contactNumber ? `Tel: ${company.contactNumber}` : "", alignment: "center" },
              { text: company?.email ? `Email: ${company.email}` : "", alignment: "center" },
              { text: company?.website || "", alignment: "center" },
            ],
          },
          {
            width: 145,
            stack: [
              { text: "People", bold: true, fontSize: 12 },
              { text: "Process", bold: true, fontSize: 12 },
              { text: "Technology", bold: true, fontSize: 12 },
              { text: "for a Better Tomorrow", fontSize: 8 },
            ],
            margin: [12, 0, 0, 0],
          },
        ],
        columnGap: 12,
        margin: [0, 0, 0, 8],
      },
      { canvas: [{ type: "line", x1: 0, y1: 0, x2: 770, y2: 0, lineColor: "#8FCBE6", lineWidth: 0.7 }] },
      { text: "PETTY CASH REPLENISHMENT REPORT", alignment: "center", bold: true, fontSize: 17, margin: [0, 12, 0, 12] },
      {
        table: {
          widths: ["*", "*"] ,
          body: [
            [
              { text: [{ text: "Party/Custodian Name: ", bold: true }, values.partyName] },
              { text: [{ text: "Date: ", bold: true }, formatDate(values.documentDate)], alignment: "right" },
            ],
            [{ text: [{ text: "Petty Cash Fund: ", bold: true }, values.accountTitle || values.accountCode || "—"], colSpan: 2, fillColor: "#F1F8FD" }, ""],
            [{ text: [{ text: "Remarks: ", bold: true }, values.remarks], colSpan: 2 }, ""],
          ],
        },
        layout: { hLineColor: () => "#CBDDF0", vLineColor: () => "#CBDDF0", paddingLeft: () => 6, paddingRight: () => 6, paddingTop: () => 4, paddingBottom: () => 4 },
        margin: [0, 0, 0, 10],
      },
      {
        table: {
          headerRows: 1,
          widths: [60, 58, 110, 84, 62, 62, 58, 58, "*"],
          body: [
            [
              "PCV Date",
              "PCV No.",
              "Supplier/Payee Name",
              "Disbursement Type",
              "Gross Amount",
              "Net of VAT",
              "VAT Amount",
              "EWT Amount",
              "Particulars",
            ].map((text) => ({ text, bold: true, fillColor: "#E8F3FF" })),
            ...rows,
            totalRow,
          ],
        },
        layout: { hLineColor: () => "#CBDDF0", vLineColor: () => "#CBDDF0" },
      },
      {
        stack: [
          { text: "Amount in Words:", bold: true },
          { text: formatAccountsPayableVoucherAmountInWords(totals.grossAmount, values.currency), margin: [0, 3, 0, 8] },
        ],
        margin: [0, 10, 0, 0],
      },
      {
        columns: [
          {
            width: "*",
            table: { widths: ["*", "*", "*"], body: [signatoryCells] },
            layout: { hLineColor: () => "#CBDDF0", vLineColor: () => "#CBDDF0" },
          },
          {
            width: 230,
            table: { widths: ["*", 86], body: [
              [{ text: "Summary", colSpan: 2, bold: true, fillColor: "#E8F3FF" }, ""],
              ["Total Gross Amount", { text: formatCurrency(totals.grossAmount, values.currency), alignment: "right" }],
              ["Less: VAT Amount", { text: formatCurrency(totals.vatAmount, values.currency), alignment: "right" }],
              ["Less: EWT Amount", { text: formatCurrency(totals.ewtAmount, values.currency), alignment: "right" }],
              [{ text: "Total Replenishment Amount", bold: true, fillColor: "#E8F3FF" },
                { text: formatCurrency(totals.replenishmentAmount, values.currency), alignment: "right", bold: true, fillColor: "#E8F3FF" }],
            ] },
            layout: { hLineColor: () => "#CBDDF0", vLineColor: () => "#CBDDF0" },
          },
        ],
        columnGap: 8,
      },
      {
        stack: [
          { text: "Notes:", bold: true },
          { text: "1. This report serves as a summary of petty cash vouchers for replenishment." },
          { text: "2. All original receipts must be attached to the corresponding PCVs." },
          { text: "3. Prepared from Gr8Books Neo. This is a system generated report." },
        ],
        margin: [0, 8, 0, 0],
        fontSize: 8,
      },
    ],
  };
}
