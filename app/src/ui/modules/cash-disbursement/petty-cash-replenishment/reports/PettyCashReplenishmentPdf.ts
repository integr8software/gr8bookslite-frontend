import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import type { Content, TableCell, TDocumentDefinitions } from "pdfmake/interfaces";
import {
  calculatePettyCashReplenishmentReportTotals,
  getPettyCashReplenishmentReportEntryCashReleased,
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
    { text: formatCurrency(getPettyCashReplenishmentReportEntryCashReleased(entry)), alignment: "right" },
    getPettyCashReplenishmentParticularsWithRemarksFallback(entry.particulars || entry.remarks, values.remarks),
  ]);
  const totalRow: TableCell[] = [
    { text: "", colSpan: 4 }, "", "", "",
    { text: formatCurrency(totals.grossAmount), alignment: "right", bold: true },
    { text: formatCurrency(totals.netAmount), alignment: "right", bold: true },
    { text: formatCurrency(totals.vatAmount), alignment: "right", bold: true },
    { text: formatCurrency(totals.ewtAmount), alignment: "right", bold: true },
    { text: formatCurrency(totals.replenishmentAmount), alignment: "right", bold: true },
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
        },
      ]
    : [];
  return {
    pageSize: "A4",
    pageOrientation: "landscape",
    pageMargins: [32, 32, 32, 32],
    defaultStyle: { font: "Roboto", fontSize: 9 },
    content: [
      {
        columns: [
          company?.logoUrl
            ? { image: company.logoUrl, fit: [64, 64], width: 72, alignment: "left" }
            : { text: "", width: 72 },
          {
            stack: [
              { text: company?.name || "[COMPANY NAME]", alignment: "center", bold: true, fontSize: 12 },
              { text: `VAT REG TIN: ${company?.tin || ""}`, alignment: "center" },
              { text: company?.address || "[Address]", alignment: "center" },
              { text: `Telephone No. ${company?.contactNumber || ""}`, alignment: "center" },
            ],
          },
          { text: "", width: 72 },
        ],
        columnGap: 4,
      },
      { text: "PETTY CASH REPLENISHMENT REPORT", alignment: "center", bold: true, fontSize: 15, margin: [0, 8, 0, 12] },
      {
        table: {
          widths: ["*", "*"] ,
          body: [
            [
              { text: [{ text: "Custodian Name: ", bold: true }, values.partyName] },
              { text: [{ text: "Date: ", bold: true }, formatDate(values.documentDate)], alignment: "right" },
            ],
            [{ text: [{ text: "Remarks: ", bold: true }, values.remarks], colSpan: 2 }, ""],
          ],
        },
        layout: { hLineColor: () => "#333333", vLineColor: () => "#333333", paddingLeft: () => 6, paddingRight: () => 6, paddingTop: () => 4, paddingBottom: () => 4 },
        margin: [0, 0, 0, 10],
      },
      {
        table: {
          headerRows: 1,
          widths: [60, 58, 110, 84, 62, 62, 58, 58, 62, "*"],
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
              "Cash Released",
              "Particulars",
            ],
            ...rows,
            totalRow,
          ],
        },
      },
      { text: `Total Gross Expenses: ${formatCurrency(totals.grossAmount)}\nTotal Net of VAT: ${formatCurrency(totals.netAmount)}\nTotal VAT: ${formatCurrency(totals.vatAmount)}\nTotal EWT: ${formatCurrency(totals.ewtAmount)}\nReplenishment Amount: ${formatCurrency(totals.replenishmentAmount)}`, alignment: "right", bold: true, margin: [0, 8, 0, 0] },
      ...signatoryContent,
    ],
  };
}
