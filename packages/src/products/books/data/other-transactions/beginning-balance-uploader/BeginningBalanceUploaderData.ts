import {
  BeginningBalanceUploaderColumns,
  BeginningBalanceUploaderStatuses,
} from "@gr8books/frontend/products/books/constants/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderConstants";
import type {
  BeginningBalanceUploaderField,
  BeginningBalanceUploaderFormValues,
  BeginningBalanceUploaderRecord,
  BeginningBalanceUploaderRow,
  BeginningBalanceUploaderTotals,
} from "@gr8books/frontend/products/books/types/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderTypes";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";

export function createBeginningBalanceUploaderRow(
  id: string,
  accntCode = "",
  accntTitle = "",
  partyCode = "",
  partyName = "",
  particulars = "",
  debit = "",
  credit = "",
  vatType = "",
  atcCode = "",
  responsibilityCenter = "",
  refNo = "",
): BeginningBalanceUploaderRow {
  return {
    id,
    accountCode: accntCode,
    accountTitle: accntTitle,
    accntCode,
    accntTitle,
    partyCode,
    partyName,
    particulars,
    debit,
    credit,
    vatType,
    atcCode,
    responsibilityCenter,
    refNo,
  };
}

export const BeginningBalanceUploaderInitialRows: BeginningBalanceUploaderRow[] = [
  createBeginningBalanceUploaderRow("1"),
];

export const BeginningBalanceUploaderInitialFormValues: BeginningBalanceUploaderFormValues = {
  currencyRate: "1.00",
  currencyType: "PHP",
  documentDate: new Date().toISOString().slice(0, 10),
  remarks: "",
  rows: BeginningBalanceUploaderInitialRows,
  transactionNumber: "Generated on save",
  status: BeginningBalanceUploaderStatuses.Draft,
  attachments: [],
};

export const MockBeginningBalanceUploaderRecords: BeginningBalanceUploaderRecord[] = [
  {
    id: "bb-2026-0001",
    transactionNumber: "BB-2026-0001",
    documentDate: "2026-01-01",
    currencyType: "PHP",
    currencyRate: "1.00",
    remarks: "Opening general ledger balances for Fiscal Year 2026",
    status: BeginningBalanceUploaderStatuses.Posted,
    attachments: [],
    createdAt: "2026-01-01T08:00:00.000Z",
    updatedAt: "2026-01-01T09:30:00.000Z",
    createdBy: "Maria Santos (Chief Accountant)",
    updatedBy: "Maria Santos (Chief Accountant)",
    rows: [
      createBeginningBalanceUploaderRow("1", "1010101001", "Cash on Hand", "PTY-0001", "Main Cashier Office", "Beginning cash on hand", "50000.00", ""),
      createBeginningBalanceUploaderRow("2", "1010102001", "Petty Cash Fund", "PTY-0002", "Petty Cash Custodian", "Beginning revolving petty cash", "25000.00", ""),
      createBeginningBalanceUploaderRow("3", "1010201001", "Cash in Bank - BDO Operating", "PTY-0003", "Banco de Oro Universal Bank", "BDO Checking Account 0012-3456", "1850000.00", ""),
      createBeginningBalanceUploaderRow("4", "1010202001", "Cash in Bank - BPI Payroll", "PTY-0004", "Bank of the Philippine Islands", "BPI Payroll Account 9876-5432", "620000.00", ""),
      createBeginningBalanceUploaderRow("5", "1010301001", "Accounts Receivable - Trade", "PTY-0005", "Pacific Office Supplies Inc.", "Customer outstanding invoices", "480000.00", ""),
      createBeginningBalanceUploaderRow("6", "1010302001", "Allowance for Bad Debts", "PTY-0005", "Pacific Office Supplies Inc.", "Allowance provision for receivables", "", "24000.00"),
      createBeginningBalanceUploaderRow("7", "1010401001", "Merchandise Inventory", "PTY-0006", "Central Distribution Warehouse", "Audited physical count inventory", "1250000.00", ""),
      createBeginningBalanceUploaderRow("8", "1010501001", "Prepaid Rent", "PTY-0007", "Ayala Land Commercial Leasing", "Office advance rental for 3 months", "180000.00", ""),
      createBeginningBalanceUploaderRow("9", "2010101001", "Accounts Payable - Trade", "PTY-0008", "Northern Logistics Corp.", "Trade payables to principal vendors", "", "540000.00"),
      createBeginningBalanceUploaderRow("10", "2010201001", "SSS / PhilHealth / HDMF Payable", "PTY-0009", "Social Security System", "Statutory contributions payable", "", "61000.00"),
      createBeginningBalanceUploaderRow("11", "2010301001", "Withholding Tax Payable - Expanded", "PTY-0010", "Bureau of Internal Revenue", "BIR Form 1601-EQ tax payable", "", "35000.00"),
      createBeginningBalanceUploaderRow("12", "3010201001", "Retained Earnings - Unappropriated", "PTY-0011", "Company Equity Reserves", "Accumulated prior year earnings", "", "1795000.00"),
      createBeginningBalanceUploaderRow("13", "3010101001", "Owner's Capital / Share Capital", "PTY-0012", "Gr8 Holding Partners", "Subscribed and paid-up capital", "", "2000000.00"),
    ],
  },
  {
    id: "bb-2026-0002",
    transactionNumber: "BB-2026-0002",
    documentDate: "2026-01-02",
    currencyType: "PHP",
    currencyRate: "1.00",
    remarks: "Customer Accounts Receivable sub-ledger opening balances breakdown",
    status: BeginningBalanceUploaderStatuses.Posted,
    attachments: [],
    createdAt: "2026-01-02T10:15:00.000Z",
    updatedAt: "2026-01-02T11:00:00.000Z",
    createdBy: "Juan Dela Cruz (AR Lead)",
    updatedBy: "Maria Santos (Chief Accountant)",
    rows: [
      createBeginningBalanceUploaderRow("1", "1010301001", "Accounts Receivable - Trade", "PTY-0005", "Pacific Office Supplies Inc.", "Invoice INV-2025-0891 opening balance", "185000.00", ""),
      createBeginningBalanceUploaderRow("2", "1010301001", "Accounts Receivable - Trade", "PTY-0013", "Cebu Industrial Hardware Co.", "Invoice INV-2025-0922 opening balance", "240000.00", ""),
      createBeginningBalanceUploaderRow("3", "1010301001", "Accounts Receivable - Trade", "PTY-0014", "Luzon Commercial Enterprises", "Invoice INV-2025-0945 opening balance", "115000.00", ""),
      createBeginningBalanceUploaderRow("4", "1010301001", "Accounts Receivable - Trade", "PTY-0015", "Davao Agri-Ventures Corp.", "Invoice INV-2025-0980 opening balance", "95000.00", ""),
      createBeginningBalanceUploaderRow("5", "3010301001", "Opening Balance Equity", "PTY-0011", "Company Equity Reserves", "Subledger reconciliation offset", "", "635000.00"),
    ],
  },
  {
    id: "bb-2026-0003",
    transactionNumber: "BB-2026-0003",
    documentDate: "2026-01-03",
    currencyType: "PHP",
    currencyRate: "1.00",
    remarks: "Vendor Accounts Payable sub-ledger opening balances breakdown",
    status: BeginningBalanceUploaderStatuses.Draft,
    attachments: [],
    createdAt: "2026-01-03T14:20:00.000Z",
    updatedAt: "2026-01-03T14:20:00.000Z",
    createdBy: "Carlos Mendoza (AP Specialist)",
    updatedBy: "Carlos Mendoza (AP Specialist)",
    rows: [
      createBeginningBalanceUploaderRow("1", "3010301001", "Opening Balance Equity", "PTY-0011", "Company Equity Reserves", "Vendor subledger clearing balance", "626000.00", ""),
      createBeginningBalanceUploaderRow("2", "2010101001", "Accounts Payable - Trade", "PTY-0008", "Northern Logistics Corp.", "Bill BILL-2025-0412 freight services", "", "210000.00"),
      createBeginningBalanceUploaderRow("3", "2010101001", "Accounts Payable - Trade", "PTY-0016", "Manila Paper Mart & Printing", "Bill BILL-2025-0455 paper stock supplies", "", "145000.00"),
      createBeginningBalanceUploaderRow("4", "2010101001", "Accounts Payable - Trade", "PTY-0017", "Metro Office Supplies Depot", "Bill BILL-2025-0480 stationery consumables", "", "92500.00"),
      createBeginningBalanceUploaderRow("5", "2010101001", "Accounts Payable - Trade", "PTY-0018", "Zenith Technology Solutions", "Bill BILL-2025-0510 IT cloud hosting maintenance", "", "178500.00"),
    ],
  },
  {
    id: "bb-2026-0004",
    transactionNumber: "BB-2026-0004",
    documentDate: "2026-01-05",
    currencyType: "PHP",
    currencyRate: "1.00",
    remarks: "Property, Plant, and Equipment opening acquisition cost and depreciation",
    status: BeginningBalanceUploaderStatuses.ForApproval,
    attachments: [],
    createdAt: "2026-01-05T09:00:00.000Z",
    updatedAt: "2026-01-05T09:00:00.000Z",
    createdBy: "Elena Cruz (Fixed Asset Accountant)",
    updatedBy: "Elena Cruz (Fixed Asset Accountant)",
    rows: [
      createBeginningBalanceUploaderRow("1", "1010601001", "Office Equipment", "PTY-0019", "Global Ergonomics Corp.", "Executive desks and server racks", "380000.00", ""),
      createBeginningBalanceUploaderRow("2", "1010602001", "Delivery & Transportation Equipment", "PTY-0020", "Toyota Manila Bay Commercial", "2 units Isuzu Traviz Delivery Vans", "1450000.00", ""),
      createBeginningBalanceUploaderRow("3", "1010603001", "IT & Computer Hardware", "PTY-0021", "Silicon Technologies Phils.", "Office workstations and switches", "290000.00", ""),
      createBeginningBalanceUploaderRow("4", "1010601002", "Accumulated Depreciation - Office Equipment", "PTY-0019", "Global Ergonomics Corp.", "Accumulated depreciation to Dec 2025", "", "95000.00"),
      createBeginningBalanceUploaderRow("5", "1010602002", "Accumulated Depreciation - Delivery Equipment", "PTY-0020", "Toyota Manila Bay Commercial", "Accumulated depreciation to Dec 2025", "", "362500.00"),
      createBeginningBalanceUploaderRow("6", "1010603002", "Accumulated Depreciation - IT Hardware", "PTY-0021", "Silicon Technologies Phils.", "Accumulated depreciation to Dec 2025", "", "116000.00"),
      createBeginningBalanceUploaderRow("7", "3010101001", "Owner's Capital / Share Capital", "PTY-0012", "Gr8 Holding Partners", "Net book value asset equity contribution", "", "1546500.00"),
    ],
  },
  {
    id: "bb-2026-0005",
    transactionNumber: "BB-2026-0005",
    documentDate: "2026-01-08",
    currencyType: "PHP",
    currencyRate: "1.00",
    remarks: "Prepaid expenses, refundable deposits, and opening input VAT balances",
    status: BeginningBalanceUploaderStatuses.Disapproved,
    attachments: [],
    createdAt: "2026-01-08T11:45:00.000Z",
    updatedAt: "2026-01-08T11:45:00.000Z",
    createdBy: "Maria Santos (Chief Accountant)",
    updatedBy: "Maria Santos (Chief Accountant)",
    rows: [
      createBeginningBalanceUploaderRow("1", "1010501001", "Prepaid Rent", "PTY-0007", "Ayala Land Commercial Leasing", "Warehouse lease prepayments", "220000.00", ""),
      createBeginningBalanceUploaderRow("2", "1010502001", "Prepaid Commercial Insurance", "PTY-0022", "Pioneer Insurance & Surety Corp.", "Annual commercial property coverage", "75000.00", ""),
      createBeginningBalanceUploaderRow("3", "1010503001", "Refundable Security Deposits", "PTY-0007", "Ayala Land Commercial Leasing", "Meralco & building utility deposits", "150000.00", ""),
      createBeginningBalanceUploaderRow("4", "1010504001", "Input VAT - Transitional Opening", "PTY-0010", "Bureau of Internal Revenue", "Unutilized input VAT carried forward", "53400.00", ""),
      createBeginningBalanceUploaderRow("5", "3010201001", "Retained Earnings - Unappropriated", "PTY-0011", "Company Equity Reserves", "Prepayments equity allocation offset", "", "498400.00"),
    ],
  },
  {
    id: "bb-2026-0006",
    transactionNumber: "BB-2026-0006",
    documentDate: "2026-01-10",
    currencyType: "PHP",
    currencyRate: "1.00",
    remarks: "Employee advances and revolving operational funds carried over from prior system",
    status: BeginningBalanceUploaderStatuses.Cancelled,
    attachments: [],
    createdAt: "2026-01-10T16:00:00.000Z",
    updatedAt: "2026-01-11T09:10:00.000Z",
    createdBy: "Juan Dela Cruz (AR Lead)",
    updatedBy: "Maria Santos (Chief Accountant)",
    rows: [
      createBeginningBalanceUploaderRow("1", "1010303001", "Advances to Officers and Employees", "PTY-0023", "Mara Santos Reyes", "Field trip advance pending settlement", "45000.00", ""),
      createBeginningBalanceUploaderRow("2", "1010303002", "Advances for Operations", "PTY-0024", "Danilo Ramos", "Branch operational fund advance", "30000.00", ""),
      createBeginningBalanceUploaderRow("3", "3010301001", "Opening Balance Equity", "PTY-0011", "Company Equity Reserves", "Reversed and cancelled due to duplication", "", "75000.00"),
    ],
  },
  {
    id: "bb-2026-0007",
    transactionNumber: "BB-2026-0007",
    documentDate: "2026-01-15",
    currencyType: "USD",
    currencyRate: "58.50",
    remarks: "Foreign currency bank accounts opening balances (USD converted to PHP)",
    status: BeginningBalanceUploaderStatuses.Posted,
    attachments: [],
    createdAt: "2026-01-15T13:30:00.000Z",
    updatedAt: "2026-01-15T14:00:00.000Z",
    createdBy: "Maria Santos (Chief Accountant)",
    updatedBy: "Maria Santos (Chief Accountant)",
    rows: [
      createBeginningBalanceUploaderRow("1", "1010203001", "Cash in Bank - FCDU USD", "PTY-0003", "Banco de Oro Universal Bank", "BDO USD Savings Account 010-9876", "25000.00", ""),
      createBeginningBalanceUploaderRow("2", "3010301001", "Opening Balance Equity", "PTY-0011", "Company Equity Reserves", "FCDU opening balance equity balance", "", "25000.00"),
    ],
  },
];

export function getNextBeginningBalanceUploaderRowId(
  rows: BeginningBalanceUploaderRow[],
) {
  return String(Math.max(0, ...rows.map((row) => Number(row.id) || 0)) + 1);
}

export function getBeginningBalanceUploaderTotals(
  rows: BeginningBalanceUploaderRow[],
): BeginningBalanceUploaderTotals {
  const debit = rows.reduce((sum, row) => sum + toAmount(row.debit), 0);
  const credit = rows.reduce((sum, row) => sum + toAmount(row.credit), 0);

  return {
    debit,
    credit,
    variance: Math.abs(debit - credit),
  };
}

export function parseBeginningBalanceSpreadsheetText(text: string) {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .filter((row, index, allRows) => row.length > 0 || index < allRows.length - 1)
    .map((row) => row.split("\t"));
}

export function detectHeaderField(header: string): BeginningBalanceUploaderField | null {
  const norm = normalizeHeader(header);
  if (norm.includes("accountcode") || norm === "accntcode" || norm === "acctcode" || norm === "code") return "accountCode";
  if (norm.includes("accounttitle") || norm === "accnttitle" || norm === "accttitle" || norm.includes("accountname") || norm === "title") return "accountTitle";
  if (norm.includes("partycode") || norm.includes("customerno") || norm.includes("vendorno") || norm.includes("supplierno") || norm === "custcode" || norm === "suppcode") return "partyCode";
  if (norm.includes("partyname") || norm.includes("customername") || norm.includes("vendorname") || norm.includes("suppliername") || norm === "party" || norm === "customer" || norm === "supplier") return "partyName";
  if (norm.includes("particular") || norm.includes("description") || norm.includes("memo") || norm.includes("remarks") || norm.includes("narrative")) return "particulars";
  if (norm === "debit" || norm.includes("debitamount") || norm.includes("dr")) return "debit";
  if (norm === "credit" || norm.includes("creditamount") || norm.includes("cr")) return "credit";
  if (norm.includes("vattype") || norm === "vat") return "vatType";
  if (norm.includes("ewt") || norm.includes("atc")) return "atcCode";
  if (norm.includes("resp") || norm.includes("center") || norm.includes("cost") || norm.includes("dept") || norm.includes("department")) return "responsibilityCenter";
  if (norm.includes("ref") || norm.includes("voucher") || norm.includes("inv") || norm.includes("reference")) return "refNo";
  return null;
}

export function isBeginningBalanceHeaderRow(
  row: string[] | undefined,
  startColumnIndex = 0,
) {
  if (!row?.length) {
    return false;
  }

  let matches = 0;
  for (let i = 0; i < row.length; i++) {
    const cell = row[i];
    if (detectHeaderField(cell) !== null) {
      matches++;
    } else {
      const col = BeginningBalanceUploaderColumns[startColumnIndex + i];
      if (col && normalizeHeader(cell) === normalizeHeader(col.label)) {
        matches++;
      }
    }
  }

  return matches >= 2;
}

export function resolvePastedColumnFields(
  firstPastedRow: string[],
  startColumnIndex: number,
  isHeaderPresent: boolean,
): BeginningBalanceUploaderField[] {
  if (isHeaderPresent) {
    return firstPastedRow.map((cell, idx) => {
      const detected = detectHeaderField(cell);
      if (detected) return detected;
      const fallback = BeginningBalanceUploaderColumns[startColumnIndex + idx];
      return fallback ? fallback.field : "particulars";
    });
  }

  // If pasted without headers, check if full row pasted (from col 0)
  if (startColumnIndex === 0 && firstPastedRow.length >= 6) {
    // Check if cell 2 is numeric or party code
    const cell2 = firstPastedRow[2]?.trim() ?? "";
    const cell5 = firstPastedRow[5]?.trim() ?? "";

    const isCell2Numeric = cell2 !== "" && Number.isFinite(Number(cell2.replace(/,/g, "")));
    const isCell5Numeric = cell5 !== "" && Number.isFinite(Number(cell5.replace(/,/g, "")));

    // Legacy template order: accountCode, accountTitle, partyCode, partyName, particulars, debit, credit
    if (!isCell2Numeric && isCell5Numeric) {
      return [
        "accountCode",
        "accountTitle",
        "partyCode",
        "partyName",
        "particulars",
        "debit",
        "credit",
        "vatType",
        "atcCode",
        "responsibilityCenter",
        "refNo",
      ];
    }

    // Accounts Payable order: accountCode, accountTitle, debit, credit, partyCode, partyName, particulars
    return [
      "accountCode",
      "accountTitle",
      "debit",
      "credit",
      "partyCode",
      "partyName",
      "particulars",
      "vatType",
      "atcCode",
      "responsibilityCenter",
      "refNo",
    ];
  }

  return BeginningBalanceUploaderColumns.slice(startColumnIndex).map((c) => c.field);
}

export function normalizeBeginningBalancePastedCell(
  field: BeginningBalanceUploaderField,
  value: string,
) {
  const trimmed = value.trim();
  if (field === "debit" || field === "credit") {
    if (!trimmed || trimmed === "-") return "";
    const clean = trimmed.replace(/[^0-9.-]/g, "");
    if (!clean || Number.isNaN(Number(clean))) return "";
    return clean;
  }
  return trimmed;
}

export function createBeginningBalanceUploaderFormValues(
  record?: BeginningBalanceUploaderRecord,
): BeginningBalanceUploaderFormValues {
  if (!record) {
    return {
      ...BeginningBalanceUploaderInitialFormValues,
      rows: [createBeginningBalanceUploaderRow("1")],
    };
  }

  return {
    currencyRate: record.currencyRate,
    currencyType: record.currencyType,
    documentDate: record.documentDate,
    remarks: record.remarks,
    rows: record.rows.map((row) => ({
      ...row,
      accountCode: row.accountCode || row.accntCode || "",
      accountTitle: row.accountTitle || row.accntTitle || "",
      accntCode: row.accntCode || row.accountCode || "",
      accntTitle: row.accntTitle || row.accountTitle || "",
      partyCode: row.partyCode ?? "",
      partyName: row.partyName ?? "",
      particulars: row.particulars ?? "",
      debit: row.debit ?? "",
      credit: row.credit ?? "",
      vatType: row.vatType ?? "",
      atcCode: row.atcCode ?? "",
      responsibilityCenter: row.responsibilityCenter ?? "",
      refNo: row.refNo ?? "",
    })),
    transactionNumber: record.transactionNumber,
    status: record.status,
    attachments: [...(record.attachments ?? [])],
  };
}

export function createBeginningBalanceUploaderRecord(
  values: BeginningBalanceUploaderFormValues,
  status: BeginningBalanceUploaderRecord["status"] = BeginningBalanceUploaderStatuses.Draft,
): BeginningBalanceUploaderRecord {
  const now = new Date().toISOString();
  const sequence = Date.now().toString().slice(-6);

  return {
    ...values,
    createdAt: now,
    id: `beginning-balance-${Date.now()}`,
    rows: values.rows.map((row) => ({ ...row })),
    status,
    transactionNumber:
      values.transactionNumber && values.transactionNumber !== "Generated on save"
        ? values.transactionNumber
        : `BB-${new Date().getFullYear()}-${sequence}`,
    updatedAt: now,
    createdBy: "System User",
    updatedBy: "System User",
  };
}

export function updateBeginningBalanceUploaderRecord(
  record: BeginningBalanceUploaderRecord,
  values: Partial<BeginningBalanceUploaderFormValues>,
): BeginningBalanceUploaderRecord {
  return {
    ...record,
    ...values,
    rows: values.rows ? values.rows.map((row) => ({ ...row })) : record.rows,
    transactionNumber: record.transactionNumber,
    updatedAt: new Date().toISOString(),
    updatedBy: "System User",
  };
}

export function formatBeginningBalanceAmount(value: number) {
  return formatCurrency(value);
}

function toAmount(value: string) {
  if (!value) return 0;
  const amount = Number.parseFloat(value.replace(/,/g, ""));
  return Number.isFinite(amount) ? amount : 0;
}

function normalizeHeader(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}
