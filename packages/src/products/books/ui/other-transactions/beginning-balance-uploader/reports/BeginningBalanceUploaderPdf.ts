import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import type { TableCell, TDocumentDefinitions } from "pdfmake/interfaces";
import {
  formatBeginningBalanceAmount,
  getBeginningBalanceUploaderTotals,
} from "@gr8books/frontend/products/books/data/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderData";
import type { BeginningBalanceUploaderFormValues } from "@gr8books/frontend/products/books/types/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderTypes";
import { formatDate } from "@gr8books/frontend/shared/utils/date.util";

pdfMake.addVirtualFileSystem(pdfFonts);

export function openBeginningBalanceUploaderPdf(values: BeginningBalanceUploaderFormValues) {
  pdfMake.createPdf(createBeginningBalanceUploaderPdfDefinition(values)).open();
}

function createBeginningBalanceUploaderPdfDefinition(
  values: BeginningBalanceUploaderFormValues,
): TDocumentDefinitions {
  const totals = getBeginningBalanceUploaderTotals(values.rows);

  const entryRows: TableCell[][] = values.rows.map((row, index) => [
    { text: String(index + 1), alignment: "center" },
    { text: row.accntCode || "-" },
    { text: row.accntTitle || "-" },
    { text: row.partyName || "-" },
    { text: row.particulars || "-" },
    { text: row.debit ? formatBeginningBalanceAmount(Number(row.debit.replace(/,/g, "")) || 0) : "-", alignment: "right" },
    { text: row.credit ? formatBeginningBalanceAmount(Number(row.credit.replace(/,/g, "")) || 0) : "-", alignment: "right" },
  ]);

  return {
    pageSize: "A4",
    pageOrientation: "landscape",
    pageMargins: [32, 32, 32, 32],
    defaultStyle: { font: "Roboto", fontSize: 9, lineHeight: 1.15 },
    content: [
      { text: "GR8BOOKS", alignment: "center", bold: true, fontSize: 16, color: "#1b2559" },
      { text: "BEGINNING BALANCE UPLOADER", alignment: "center", bold: true, fontSize: 13, margin: [0, 2, 0, 4] },
      { text: values.transactionNumber, alignment: "center", fontSize: 11, color: "#4318FF", margin: [0, 0, 0, 16] },
      {
        columns: [
          { text: [{ text: "BB Date: ", bold: true }, formatDate(values.documentDate)] },
          { text: [{ text: "Currency: ", bold: true }, `${values.currencyType} (Rate: ${values.currencyRate})`] },
          { text: [{ text: "Status: ", bold: true }, values.status] },
        ],
        margin: [0, 0, 0, 12],
      },
      {
        table: {
          headerRows: 1,
          widths: [24, 75, 150, 140, "*", 75, 75],
          body: [
            [
              { text: "#", bold: true, alignment: "center" },
              { text: "Account Code", bold: true },
              { text: "Account Title", bold: true },
              { text: "Party Name", bold: true },
              { text: "Particulars", bold: true },
              { text: "Debit", bold: true, alignment: "right" },
              { text: "Credit", bold: true, alignment: "right" },
            ],
            ...entryRows,
            [
              { text: "TOTALS", colSpan: 5, bold: true, alignment: "right" },
              {},
              {},
              {},
              {},
              { text: formatBeginningBalanceAmount(totals.debit), bold: true, alignment: "right" },
              { text: formatBeginningBalanceAmount(totals.credit), bold: true, alignment: "right" },
            ],
          ],
        },
      },
      {
        columns: [
          {
            text: [{ text: "Remarks: ", bold: true }, values.remarks || "None"],
            margin: [0, 12, 0, 0],
          },
          {
            text: [
              { text: "Variance: ", bold: true },
              formatBeginningBalanceAmount(totals.variance),
            ],
            alignment: "right",
            margin: [0, 12, 0, 0],
          },
        ],
      },
    ],
  };
}
