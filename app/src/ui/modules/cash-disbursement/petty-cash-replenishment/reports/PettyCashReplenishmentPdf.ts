import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import type { TableCell, TDocumentDefinitions } from "pdfmake/interfaces";
import {
  calculatePettyCashReplenishmentTotals,
  getPettyCashReplenishmentParticularsWithRemarksFallback,
  getPettyCashReplenishmentReportParticulars,
} from "@/app/src/data/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentData";
import type { PettyCashReplenishmentFormValues } from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { formatCurrency } from "@/app/src/utils/currency.util";
import { formatDate } from "@/app/src/utils/date.util";

pdfMake.addVirtualFileSystem(pdfFonts);

export function openPettyCashReplenishmentPdf(values: PettyCashReplenishmentFormValues) {
  pdfMake.createPdf(createPdfDefinition(values)).open();
}

function createPdfDefinition(values: PettyCashReplenishmentFormValues): TDocumentDefinitions {
  const totals = calculatePettyCashReplenishmentTotals(values.entries);
  const rows: TableCell[][] = values.entries.map((entry) => [
    entry.pettyCashNo,
    formatDate(entry.pettyCashDate),
    entry.employeeCode || entry.supplierCode || "",
    entry.employee || entry.supplierName || "",
    { text: formatCurrency(Number(entry.amount?.replace(/,/g, "")) || 0), alignment: "right" },
    { text: formatCurrency(Number(entry.netAmount?.replace(/,/g, "") ?? entry.amount?.replace(/,/g, "")) || 0), alignment: "right" },
    entry.vatType || "",
    { text: entry.vatPercent || "0%", alignment: "right" },
    { text: formatCurrency(Number(entry.vatAmount?.replace(/,/g, "")) || 0), alignment: "right" },
    entry.ewtCode || "",
    { text: entry.ewtPercent || "0%", alignment: "right" },
    { text: formatCurrency(Number(entry.ewtAmount?.replace(/,/g, "")) || 0), alignment: "right" },
    getPettyCashReplenishmentParticularsWithRemarksFallback(entry.particulars || entry.remarks, values.remarks),
  ]);
  const reportParticulars = getPettyCashReplenishmentReportParticulars(values);
  const forRemarks = values.remarks.trim() || "-";
  return {
    pageSize: "A4",
    pageOrientation: "landscape",
    pageMargins: [32, 32, 32, 32],
    defaultStyle: { font: "Roboto", fontSize: 9 },
    content: [
      { text: "PETTY CASH FUND REPLENISHMENT", alignment: "center", bold: true, fontSize: 18 },
      { text: values.transactionNo, alignment: "center", margin: [0, 4, 0, 20] },
      {
        columns: [
          { text: [{ text: "Party: ", bold: true }, values.partyName] },
          { text: [{ text: "Document Date: ", bold: true }, formatDate(values.documentDate)] },
          { text: [{ text: "Total Amount: ", bold: true }, formatCurrency(totals.totalAmount)] },
        ],
        margin: [0, 0, 0, 16],
      },
      {
        columns: [
          { text: [{ text: "PARTICULARS: ", bold: true }, reportParticulars] },
          { text: [{ text: "FOR: ", bold: true }, forRemarks] },
        ],
        margin: [0, 0, 0, 16],
      },
      {
        table: {
          headerRows: 1,
          widths: [68, 58, 58, "*", 56, 56, 60, 36, 56, 54, 36, 56, "*"],
          body: [
            [
              "Petty Cash Voucher No",
              "Date",
              "Employee Code",
              "Employee Name",
              "Amount",
              "Net of VAT",
              "VAT Type",
              "VAT Rate",
              "VAT Amount",
              "EWT Code",
              "EWT Rate",
              "EWT Amount",
              "Particulars",
            ],
            ...rows,
          ],
        },
      },
      { text: [{ text: "Remarks: ", bold: true }, forRemarks], margin: [0, 16, 0, 0] },
    ],
  };
}
