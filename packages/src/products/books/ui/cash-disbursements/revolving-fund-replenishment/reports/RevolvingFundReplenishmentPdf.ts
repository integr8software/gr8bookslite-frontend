import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import type { Content, TableCell, TDocumentDefinitions } from "pdfmake/interfaces";
import {
  calculateRevolvingFundReplenishmentReportTotals,
  getRevolvingFundReplenishmentParticularsWithRemarksFallback,
  getRevolvingFundReplenishmentReportEntries,
} from "@gr8books/frontend/products/books/data/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentData";
import type { RevolvingFundReplenishmentFormValues } from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { formatDate } from "@gr8books/frontend/shared/utils/date.util";
import type { FormSignatoryRow } from "@gr8books/frontend/products/books/types/system-administration/form-signatory/FormSignatoryTypes";
import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";

pdfMake.addVirtualFileSystem(pdfFonts);

export function openRevolvingFundReplenishmentPdf(
  values: RevolvingFundReplenishmentFormValues,
  signatories: FormSignatoryRow[] = [],
  company?: WorkspaceCompanyRecord,
) {
  pdfMake.createPdf(createPdfDefinition(values, signatories, company)).open();
}

export function createRevolvingFundReplenishmentPdfBlob(
  values: RevolvingFundReplenishmentFormValues,
  signatories: FormSignatoryRow[] = [],
  company?: WorkspaceCompanyRecord,
): Promise<Blob> {
  return pdfMake.createPdf(createPdfDefinition(values, signatories, company)).getBlob();
}

function createPdfDefinition(
  values: RevolvingFundReplenishmentFormValues,
  signatories: FormSignatoryRow[],
  company?: WorkspaceCompanyRecord,
): TDocumentDefinitions {
  const reportEntries = getRevolvingFundReplenishmentReportEntries(values.entries);
  const totals = calculateRevolvingFundReplenishmentReportTotals(reportEntries);
  const rows: TableCell[][] = reportEntries.map((entry) => [
    formatDate(entry.revolvingFundDate),
    entry.revolvingFundNo,
    entry.supplierName || "",
    entry.disbursementType || "",
    { text: formatCurrency(Number(entry.amount?.replace(/,/g, "")) || 0), alignment: "right" },
    { text: formatCurrency(Number(entry.netAmount?.replace(/,/g, "") ?? entry.amount?.replace(/,/g, "")) || 0), alignment: "right" },
    { text: formatCurrency(Number(entry.vatAmount?.replace(/,/g, "")) || 0), alignment: "right" },
    { text: formatCurrency(Number(entry.ewtAmount?.replace(/,/g, "")) || 0), alignment: "right" },
    getRevolvingFundReplenishmentParticularsWithRemarksFallback(entry.particulars || entry.remarks, values.remarks),
  ]);
  const totalRow: TableCell[] = [
    { text: "", colSpan: 4 }, "", "", "",
    { text: formatCurrency(totals.grossAmount), alignment: "right", bold: true },
    { text: formatCurrency(totals.netAmount), alignment: "right", bold: true },
    { text: formatCurrency(totals.vatAmount), alignment: "right", bold: true },
    { text: formatCurrency(totals.ewtAmount), alignment: "right", bold: true },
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
      { text: "REVOLVING FUND REPLENISHMENT REPORT", alignment: "center", bold: true, fontSize: 15, margin: [0, 8, 0, 12] },
      {
        table: {
          widths: ["*", "*"] ,
          body: [
            [
              { text: [{ text: "Requestor Name: ", bold: true }, values.partyName] },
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
          widths: [60, 58, 110, 84, 62, 62, 58, 58, "*"],
          body: [
            [
              "RF Date",
              "RF No.",
              "Supplier/Payee Name",
              "Disbursement Type",
              "Gross Amount",
              "Net of VAT",
              "VAT Amount",
              "EWT Amount",
              "Particulars",
            ],
            ...rows,
            totalRow,
          ],
        },
      },
      ...signatoryContent,
    ],
  };
}
