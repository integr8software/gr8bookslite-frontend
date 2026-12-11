import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import type { TableCell, TDocumentDefinitions } from "pdfmake/interfaces";
import {
  calculateRevolvingFundTotals,
  getRevolvingFundReportParticulars,
} from "@gr8books/frontend/products/books/data/cash-disbursements/revolving-fund/RevolvingFundData";
import type { RevolvingFundFormValues } from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund/RevolvingFundTypes";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { formatDate } from "@gr8books/frontend/shared/utils/date.util";

pdfMake.addVirtualFileSystem(pdfFonts);

export function openRevolvingFundPdf(values: RevolvingFundFormValues) {
  pdfMake.createPdf(createRevolvingFundPdfDefinition(values)).open();
}

export function createRevolvingFundPdfBlob(values: RevolvingFundFormValues): Promise<Blob> {
  return pdfMake.createPdf(createRevolvingFundPdfDefinition(values)).getBlob();
}

function createRevolvingFundPdfDefinition(values: RevolvingFundFormValues): TDocumentDefinitions {
  const totals = calculateRevolvingFundTotals(values.items);
  const itemRows: TableCell[][] = values.items.map((item) => [
    formatDate(item.date),
    item.supplierName,
    { text: formatCurrency(Number(item.grossAmount.replace(/,/g, "")) || 0), alignment: "right" },
    item.vatType,
    { text: item.vatPercent, alignment: "right" },
    { text: formatCurrency(Number(item.vatAmount.replace(/,/g, "")) || 0), alignment: "right" },
    item.ewtCode,
    { text: item.ewtPercent, alignment: "right" },
    { text: formatCurrency(Number(item.ewtAmount.replace(/,/g, "")) || 0), alignment: "right" },
    { text: formatCurrency(Number(item.netAmount.replace(/,/g, "")) || 0), alignment: "right" },
    item.particulars.trim() || values.remarks.trim() || "-",
  ]);
  return {
    pageSize: "A4",
    pageOrientation: "landscape",
    pageMargins: [32, 32, 32, 32],
    defaultStyle: { font: "Roboto", fontSize: 9 },
    content: [
      { text: "REVOLVING FUND FUND", alignment: "center", bold: true, fontSize: 18 },
      { text: values.transactionNo, alignment: "center", margin: [0, 4, 0, 20] },
      {
        columns: [
          { text: [{ text: "Requestor Name: ", bold: true }, values.partyName] },
          { text: [{ text: "Document Date: ", bold: true }, formatDate(values.documentDate)] },
          { text: [{ text: "Gross Amount: ", bold: true }, formatCurrency(totals.grossAmount)] },
        ],
        margin: [0, 0, 0, 16],
      },
      { text: [{ text: "PARTICULARS: ", bold: true }, getRevolvingFundReportParticulars(values)], margin: [0, 0, 0, 6] },
      { text: [{ text: "FOR: ", bold: true }, values.remarks.trim() || "-"], margin: [0, 0, 0, 16] },
      {
        table: {
          headerRows: 1,
          widths: [58, "*", 58, 60, 36, 56, 54, 36, 56, 56, "*"],
          body: [
            [
              "Date",
              "Supplier Name",
              "Gross Amount",
              "VAT Type",
              "VAT Rate",
              "VAT Amount",
              "EWT Code",
              "EWT Rate",
              "EWT Amount",
              "Net of VAT",
              "Particulars",
            ],
            ...itemRows,
          ],
        },
      },
    ],
  };
}
