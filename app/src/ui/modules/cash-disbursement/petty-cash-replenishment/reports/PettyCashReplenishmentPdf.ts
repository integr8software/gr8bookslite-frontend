import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import type { Content, TableCell, TDocumentDefinitions } from "pdfmake/interfaces";
import { formatAccountsPayableVoucherAmountInWords } from "@/app/src/data/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherReportData";
import {
  calculatePettyCashReplenishmentReportTotals,
  getPettyCashReplenishmentParticularsWithRemarksFallback,
  getPettyCashReplenishmentReportEntries,
} from "@/app/src/data/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentData";
import type { PettyCashReplenishmentFormValues } from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { formatCurrency } from "@/app/src/utils/currency.util";
import { formatDate } from "@/app/src/utils/date.util";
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
  const reportEntries = getPettyCashReplenishmentReportEntries(values.entries);
  const totals = calculatePettyCashReplenishmentReportTotals(reportEntries);
  const rows: TableCell[][] = reportEntries.map((entry) => [
    formatDate(entry.pettyCashDate),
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
  const signatoryContent: Content[] = signatories.length
    ? [
        {
          columns: signatories.map((signatory) => ({
            stack: [
              ...(signatory.signaturePreview
                ? [{ image: signatory.signaturePreview, fit: [110, 38] as [number, number], alignment: "center" as const, margin: [0, 0, 0, 4] }]
                : [{ text: "", margin: [0, 30, 0, 0] }]),
              { text: signatory.name, bold: true, alignment: "center" as const },
              { text: signatory.position, alignment: "center" as const },
              { text: signatory.label, alignment: "center" as const, margin: [0, 4, 0, 0] },
            ],
            width: "*" as const,
          } as Content)),
          columnGap: 12,
          margin: [0, 24, 0, 0],
        },
      ]
    : [];
  return {
    pageSize: "A4",
    pageOrientation: "landscape",
    pageMargins: [32, 32, 32, 32],
    defaultStyle: { font: "Roboto", fontSize: 9, color: "#172342" },
    content: [
      {
        columns: [
          company?.logoUrl
            ? { image: company.logoUrl, fit: [64, 64], width: 72, alignment: "left" }
            : { text: company?.name || "Company", bold: true, fontSize: 15, color: "#1D4E88", width: 72 },
          {
            stack: [
              { text: company?.name || "Company name", alignment: "center", bold: true, fontSize: 12 },
              { text: company?.address || "", alignment: "center" },
              { text: company?.tin ? `VAT REG TIN: ${company.tin}` : "", alignment: "center" },
              { text: company?.contactNumber ? `Telephone No. ${company.contactNumber}` : "", alignment: "center" },
            ],
          },
          { text: "", width: 72 },
        ],
        columnGap: 4,
      },
      { canvas: [{ type: "line", x1: 0, y1: 0, x2: 770, y2: 0, lineColor: "#172342", lineWidth: 0.7 }] },
      { text: "PETTY CASH REPLENISHMENT REPORT", alignment: "center", bold: true, fontSize: 17, margin: [0, 12, 0, 12] },
      {
        table: {
          widths: ["*", "*"] ,
          body: [
            [
              { text: [{ text: "Custodian Name: ", bold: true }, values.partyName] },
              { text: [{ text: "Date: ", bold: true }, formatDate(values.documentDate)], alignment: "right" },
            ],
            [{ text: [{ text: "Petty Cash Fund: ", bold: true }, values.accountTitle || values.accountCode || "—"], colSpan: 2 }, ""],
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
        columns: [
          { width: "*", stack: [
            { text: "Amount in Words:", bold: true },
            { text: formatAccountsPayableVoucherAmountInWords(totals.grossAmount, values.currency), margin: [0, 4, 0, 0] },
          ] },
          {
            width: 230,
            table: { widths: ["*", 86], body: [
              ["Total Gross Amount", { text: formatCurrency(totals.grossAmount, values.currency), alignment: "right" }],
              ["VAT Amount", { text: formatCurrency(totals.vatAmount, values.currency), alignment: "right" }],
              ["EWT Amount", { text: formatCurrency(totals.ewtAmount, values.currency), alignment: "right" }],
              [{ text: "Total Replenishment Amount", bold: true, fillColor: "#E8F3FF" },
                { text: formatCurrency(totals.replenishmentAmount, values.currency), alignment: "right", bold: true, fillColor: "#E8F3FF" }],
            ] },
            layout: { hLineColor: () => "#CBDDF0", vLineColor: () => "#CBDDF0" },
          },
        ],
        columnGap: 20,
        margin: [0, 14, 0, 0],
      },
      ...signatoryContent,
    ],
  };
}
