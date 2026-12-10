import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import type { TableCell, TDocumentDefinitions } from "pdfmake/interfaces";
import {
  calculateCashAdvanceTotal,
  formatCashAdvanceAmount,
  getCashAdvanceRecipientLine,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceData";
import type {
  CashAdvanceFormValues,
  CashAdvanceItem,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { formatDate } from "@gr8books/frontend/shared/utils/date.util";

pdfMake.addVirtualFileSystem(pdfFonts);

export function openCashAdvancePdf(
  values: CashAdvanceFormValues,
  responsibilityCenterOptions: AppAdvancedDropdownOption[] = [],
) {
  pdfMake.createPdf(createCashAdvancePdfDefinition(values, responsibilityCenterOptions)).open();
}

function createCashAdvancePdfDefinition(
  values: CashAdvanceFormValues,
  responsibilityCenterOptions: AppAdvancedDropdownOption[],
): TDocumentDefinitions {
  const lines = [getCashAdvanceRecipientLine(values)];
  const totalAmount = calculateCashAdvanceTotal(lines);
  const responsibilityCenterNames = Array.from(
    new Set(
      lines.map((item) => getResponsibilityCenterName(item.responsibilityCenter, responsibilityCenterOptions)).filter(Boolean),
    ),
  ).join(", ");

  const itemRows: TableCell[][] = lines.map((row: CashAdvanceItem, index: number) => [
    { text: String(index + 1), alignment: "center" },
    { text: row.partyName || "-" },
    { text: getResponsibilityCenterName(row.responsibilityCenter, responsibilityCenterOptions) || "-" },
    { text: row.particulars?.trim() || values.remarks.trim() || "-" },
    { text: formatCashAdvanceAmount(row.amount), alignment: "right" },
  ]);

  return {
    pageSize: "A4",
    pageMargins: [32, 32, 32, 32],
    defaultStyle: {
      font: "Roboto",
      fontSize: 9,
      lineHeight: 1.15,
    },
    content: [
      {
        table: {
          widths: [100, "*", 100],
          body: [
            [
              {
                text: "integr8",
                color: "#126eb8",
                bold: true,
                fontSize: 24,
                alignment: "center",
                margin: [0, 8, 0, 0],
              },
              {
                stack: [
                  { text: "Your Company Name Here", bold: true, fontSize: 12, alignment: "center" },
                  { text: "VAT REG TIN : 000-000-000", alignment: "center", margin: [0, 4, 0, 0] },
                  {
                    text: "ABC, 123, Sample, Malamig, CITY OF MANDALUYONG, NCR, SECOND DISTRICT",
                    alignment: "center",
                    margin: [0, 4, 0, 0],
                  },
                  { text: "Telephone No: 0967-237-4514", alignment: "center", margin: [0, 8, 0, 0] },
                ],
              },
              { text: "" },
            ],
          ],
        },
        layout: "noBorders",
        margin: [0, 0, 0, 16],
      },
      {
        text: "CASH ADVANCE",
        alignment: "center",
        bold: true,
        fontSize: 16,
        margin: [0, 0, 0, 4],
      },
      {
        text: values.transNo || "-",
        alignment: "center",
        bold: true,
        fontSize: 12,
        margin: [0, 0, 0, 16],
      },
      {
        columns: [
          { text: [{ text: "Requestor Name: ", bold: true }, values.partyName || "-"] },
          { text: [{ text: "Document Date: ", bold: true }, formatDate(values.documentDate)] },
        ],
        margin: [0, 0, 0, 8],
      },
      {
        columns: [
          { text: [{ text: "Project: ", bold: true }, values.projectName || values.projectCode || "-"] },
          { text: [{ text: "Total Amount: ", bold: true }, formatCashAdvanceAmount(totalAmount)] },
        ],
        margin: [0, 0, 0, 8],
      },
      {
        columns: [
          { text: [{ text: "Responsibility Center: ", bold: true }, responsibilityCenterNames || "-"] },
          { text: [{ text: "Status: ", bold: true }, values.status || "-"] },
        ],
        margin: [0, 0, 0, 8],
      },
      {
        text: [{ text: "Remarks: ", bold: true }, values.remarks.trim() || "-"],
        margin: [0, 0, 0, 16],
      },
      {
        text: "Cash Advance Entries",
        bold: true,
        fontSize: 11,
        margin: [0, 8, 0, 8],
      },
      {
        table: {
          headerRows: 1,
          widths: [24, "*", 120, "*", 80],
          body: [
            [
              { text: "#", bold: true, alignment: "center" },
              { text: "Employee Name", bold: true },
              { text: "Responsibility Center", bold: true },
              { text: "Remarks", bold: true },
              { text: "Amount", bold: true, alignment: "right" },
            ],
            ...itemRows,
            [
              { text: "Total", colSpan: 4, bold: true },
              {},
              {},
              {},
              { text: formatCashAdvanceAmount(totalAmount), bold: true, alignment: "right" },
            ],
          ],
        },
        layout: {
          hLineWidth: (i: number, node: { table: { body: TableCell[][] } }) =>
            i === 0 || i === 1 || i === node.table.body.length ? 1 : 0.5,
          vLineWidth: () => 0,
          hLineColor: (i: number, node: { table: { body: TableCell[][] } }) =>
            i === 0 || i === 1 || i === node.table.body.length ? "#212738" : "#e2e8f0",
          paddingLeft: () => 4,
          paddingRight: () => 4,
          paddingTop: () => 6,
          paddingBottom: () => 6,
        },
        margin: [0, 0, 0, 24],
      },
      {
        columns: [
          { text: [{ text: "Prepared by:\n\n\n\n", bold: true }, "____________________"] },
          { text: [{ text: "Checked by:\n\n\n\n", bold: true }, "____________________"] },
          { text: [{ text: "Approved by:\n\n\n\n", bold: true }, "____________________"] },
        ],
        margin: [0, 16, 0, 0],
      },
    ],
  };
}

function getResponsibilityCenterName(value: string, options: AppAdvancedDropdownOption[]) {
  if (!value) return "";
  return options.find((option) => option.value === value || option.label === value || option.name === value)?.name ?? value;
}
