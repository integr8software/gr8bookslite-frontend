import { getPaymentVoucherSourceModuleLabel } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/PaymentVoucherSource";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import type { ContentTable, TableCell, TDocumentDefinitions } from "pdfmake/interfaces";
import { ReportPdfNoBordersLayout, ReportPdfThinGridLayout } from "@gr8books/frontend/shared/constants/reports/ReportPdfLayoutConstants";
import { formatCurrency } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherData";
import { getCashVoucherPurchaseRequestReference } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherReferenceData";
import type { CashVoucherLineEntry, CashVoucherFormValues } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";

pdfMake.addVirtualFileSystem(pdfFonts);

const navy = "#12305f";
const border = "#b9cde0";
const pale = "#e2effb";

export function openCashVoucherPdf(values: CashVoucherFormValues) {
  pdfMake.createPdf(createCashVoucherPdfDefinition(values)).open();
}

export function createCashVoucherPdfBlob(values: CashVoucherFormValues): Promise<Blob> {
  return pdfMake.createPdf(createCashVoucherPdfDefinition(values)).getBlob();
}

function createCashVoucherPdfDefinition(values: CashVoucherFormValues): TDocumentDefinitions {
  return {
    pageSize: "A4",
    pageOrientation: "portrait",
    pageMargins: [28, 24, 28, 24],
    defaultStyle: { font: "Roboto", fontSize: 8, lineHeight: 1.05 },
    content: [
      createHeaderTable(),
      createTitleAndDateRow(values),
      createDetailsPanels(values),
      createEntriesTable(values),
      createPurposeBox(values),
      createApprovalTable(values),
      createFooterTable(),
    ],
  };
}

function createHeaderTable(): ContentTable {
  return {
    table: {
      widths: [175, "*"],
      body: [[
        { text: "Company Logo", alignment: "center", color: navy, bold: true, fontSize: 8, margin: [0, 20, 0, 14] },
        {
          stack: [
            { text: "Your Company Name Here", bold: true, fontSize: 12 },
            { text: "Abc, 123, Sample, Malamig, Mandaluyong City", margin: [0, 3, 0, 0] },
            { text: "+63 928 576 7289 | companywebsite.com", margin: [0, 3, 0, 0] },
            { text: "VAT REG TIN: 000-000-000-000", margin: [0, 3, 0, 0] },
          ],
          margin: [4, 10, 0, 10],
        },
      ]],
    },
    layout: ReportPdfNoBordersLayout,
    margin: [0, 0, 0, 8],
  };
}

function createTitleAndDateRow(values: CashVoucherFormValues): ContentTable {
  const documentNo = values.voucherNo || values.invoiceReferenceNo || "-";
  return {
    table: {
      widths: ["*", 170],
      body: [[
        {
          stack: [
            { text: "CASH VOUCHER", bold: true, fontSize: 21, color: navy },
            { text: "Cash disbursement voucher for approved payments.", fontSize: 8, margin: [0, 5, 0, 0] },
          ],
          margin: [0, 10, 8, 8],
        },
        {
          table: {
            widths: [48, "*"],
            body: [
              metadataRow("CV No.", documentNo),
              metadataRow("Date", formatShortDateLabel(values.voucherDate)),
              metadataRow("Status", values.status),
            ],
          },
          layout: ReportPdfThinGridLayout,
          fillColor: "#edf3fb",
        },
      ]],
    },
    layout: ReportPdfNoBordersLayout,
    margin: [0, 0, 0, 7],
  };
}

function metadataRow(label: string, value: string): TableCell[] {
  return [
    { text: label, bold: true, fillColor: "#edf3fb", margin: [4, 5, 3, 4] },
    { text: value || "-", margin: [4, 5, 3, 4] },
  ];
}

function createDetailsPanels(values: CashVoucherFormValues): ContentTable {
  return {
    table: {
      widths: ["*", "*"],
      body: [[
        detailsPanel("PAYEE INFORMATION", [
          ["Payee", values.partyName],
          ["Reference Module", getPaymentVoucherSourceModuleLabel(values.sourceModule)],
          ["Invoice Ref.", values.invoiceReferenceNo],
          ["Cost Center", values.costCenter || values.projectName],
        ]),
        detailsPanel("PAYMENT INFORMATION", [
          ["Payment Method", values.paymentMethod],
          ["Due Date", formatShortDateLabel(values.paymentDueDate)],
          ["Currency", values.currency],
          ["Exchange Rate", values.exchangeRate],
        ]),
      ]],
    },
    layout: ReportPdfNoBordersLayout,
    margin: [0, 0, 0, 8],
  };
}

function detailsPanel(title: string, rows: Array<[string, string]>): ContentTable {
  return {
    table: {
      widths: [92, "*"],
      body: [
        [{ text: title, colSpan: 2, bold: true, color: navy, fillColor: pale, margin: [5, 5, 4, 4] }, {}],
        ...rows.map(([label, value]): TableCell[] => [
          { text: label, bold: true, margin: [4, 4, 3, 3] },
          { text: value || "-", margin: [4, 4, 3, 3] },
        ]),
      ],
    },
    layout: ReportPdfThinGridLayout,
    margin: [0, 0, 5, 0],
  };
}

function createEntriesTable(values: CashVoucherFormValues): ContentTable {
  const rows: TableCell[][] = [
    ["Account", "Payee", "Particulars", "Cost Center", "Debit", "Credit"].map((label, index) =>
      tableCell(label, index > 3, true),
    ),
    ...values.lineEntries.map((entry) => createEntryRow(entry, values)),
    [
      { text: "*** Nothing Follows ***", colSpan: 4, fillColor: "#eef3fb", bold: true, margin: [4, 5, 3, 4] },
      {},
      {},
      {},
      tableCell(formatCurrency(getTotalDebit(values)), true, true, "#eef3fb"),
      tableCell(formatCurrency(getTotalCredit(values)), true, true, "#eef3fb"),
    ],
  ];

  return {
    table: { headerRows: 1, widths: [92, 84, 136, 82, 65, 65], body: rows },
    layout: ReportPdfThinGridLayout,
    margin: [0, 0, 0, 8],
  };
}

function createEntryRow(entry: CashVoucherLineEntry, values: CashVoucherFormValues): TableCell[] {
  return [
    tableCell(formatAccountLabel(entry.accountCode, entry.accountName)),
    tableCell(entry.partyName || entry.partyCode || values.partyName || "-"),
    tableCell(entry.particulars || entry.remarks || "-"),
    tableCell(entry.responsibilityCenter || values.costCenter || "-"),
    tableCell(entry.debit ? formatCurrency(entry.debit) : "", true),
    tableCell(entry.credit ? formatCurrency(entry.credit) : "", true),
  ];
}

function tableCell(text: string, right = false, bold = false, fillColor?: string): TableCell {
  return {
    text,
    alignment: right ? "right" : "left",
    bold,
    fillColor,
    margin: [4, 5, 3, 4],
  };
}

function createPurposeBox(values: CashVoucherFormValues): ContentTable {
  return {
    table: {
      widths: ["*"],
      body: [
        [{ text: "Purpose / Remarks:", bold: true, margin: [5, 4, 4, 2] }],
        [{ text: values.remarks || " ", fillColor: "#f6f8fb", margin: [5, 6, 4, 12] }],
      ],
    },
    layout: ReportPdfThinGridLayout,
    margin: [0, 0, 0, 8],
  };
}

function createApprovalTable(values: CashVoucherFormValues): ContentTable {
  return {
    table: {
      widths: ["*", "*", "*", "*"],
      body: [
        [
          approvalCell("Prepared by:", values.preparedBy || "-"),
          approvalCell("Verified by:", "-"),
          approvalCell("Approved by:", "-"),
          {
            stack: [
              { text: "PR Reference No.:", bold: true, fillColor: "#eef3fb" },
              { text: getCashVoucherPurchaseRequestReference(values) || "-", bold: true, fontSize: 13, color: navy, alignment: "center", margin: [2, 15, 2, 10] },
            ],
            margin: [4, 4, 4, 4],
          },
        ],
      ],
    },
    layout: ReportPdfThinGridLayout,
    margin: [0, 0, 0, 5],
  };
}

function approvalCell(label: string, value: string): TableCell {
  return {
    stack: [
      { text: label, bold: true, fillColor: "#eef3fb" },
      { text: "", margin: [0, 20, 0, 0] },
      { text: value, alignment: "center", margin: [0, 4, 0, 4] },
    ],
    margin: [4, 4, 4, 4],
  };
}

function createFooterTable(): ContentTable {
  return {
    table: {
      widths: ["*", "*", "*"],
      body: [[
        { text: "Your Company Name Here", bold: true, color: navy, margin: [0, 4, 0, 0] },
        { text: "+63 928 576 7289", alignment: "center", color: navy, margin: [0, 4, 0, 0] },
        { text: "companywebsite.com", alignment: "right", color: navy, margin: [0, 4, 0, 0] },
      ]],
    },
    layout: ReportPdfNoBordersLayout,
    margin: [0, 3, 0, 0],
  };
}

function getTotalDebit(values: CashVoucherFormValues) {
  return values.lineEntries.reduce((total, entry) => total + entry.debit, 0);
}

function getTotalCredit(values: CashVoucherFormValues) {
  return values.lineEntries.reduce((total, entry) => total + entry.credit, 0);
}

function formatAccountLabel(accountCode: string, accountName: string) {
  if (accountCode && accountName) return accountCode + " - " + accountName;
  return accountCode || accountName || "-";
}

function parseMoneyAmount(value: string) {
  const amount = Number.parseFloat(value.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(amount) ? amount : 0;
}

function formatShortDateLabel(value: string) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("en-US", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(value));
}

