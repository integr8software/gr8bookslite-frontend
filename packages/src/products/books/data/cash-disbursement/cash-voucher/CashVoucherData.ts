import type {
  CashVoucherAttachment,
  CashVoucherBankAccount,
  CashVoucherPaymentAccount,
  CashVoucherLineEntry,
  CashVoucherPaymentDetails,
  CashVoucherStatus,
  CashVoucherDisplayStatus,
  CashVoucherTaxDetails,
  CashVoucherTransactionRecord,
  CashVoucherFormValues,
  CashVoucherHistoryEntry,
  CashVoucherRecord,
  CashVoucherGeneratedAccount,
  CashVoucherGeneratedAccountOptions,
} from "@gr8books/frontend/products/books/types/cash-disbursement/cash-voucher/CashVoucherTypes";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { CashVoucherStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { formatCurrency as formatCurrencyValue, roundCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { parseFlexibleDate } from "@gr8books/frontend/shared/utils/date.util";
import { parseTaxPercent } from "@gr8books/frontend/shared/utils/percentage.util";
import { calculateAtcTreatmentAmounts } from "@gr8books/frontend/shared/data/tax/TaxData";

export function createBlankCashVoucherLineEntry(overrides: Partial<CashVoucherLineEntry> = {}): CashVoucherLineEntry {
  const refId = overrides.refId ?? "";
  const responsibilityCenter = overrides.responsibilityCenter ?? "";
  const particulars = overrides.particulars ?? overrides.remarks ?? "";

  return {
    accountCode: "",
    accountName: "",
    disbursementType: overrides.disbursementType ?? "",
    atcCode: "",
    checkDate: "",
    checkNo: "",
    checkStatus: "",
    credit: 0,
    debit: 0,
    id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    particulars,
    remarks: particulars,
    partyCode: "",
    partyName: "",
    refId,
    responsibilityCenter,
    status: "Pending",
    taxDetails: {
      ...createTaxDetails(0, "0%"),
      refId,
      responsibilityCenter,
    },
    taxRate: "0%",
    vatType: "",
    ...overrides,
  };
}

export function ensureCashVoucherLineEntries(entries: CashVoucherLineEntry[]) {
  return entries.length > 0 ? entries : [createBlankCashVoucherLineEntry()];
}

const LegacyDemoAttachmentNames = new Set([
  "invoice-office-depot.pdf",
  "approval-memo-q2.docx",
  "retainer-billing.pdf",
  "travel-receipts.zip",
]);

export function removeLegacyDemoAttachments(attachments?: CashVoucherAttachment[] | null) {
  return (attachments ?? []).filter((attachment) => !LegacyDemoAttachmentNames.has(attachment.name));
}

export function sanitizeCashVoucherRecord(voucher: CashVoucherRecord): CashVoucherRecord {
  const createdAt = voucher.createdAt ?? voucher.history?.[0]?.createdAt ?? "";
  const updatedAt = voucher.updatedAt ?? voucher.history?.[voucher.history.length - 1]?.createdAt ?? createdAt;
  const lineEntries = normalizeGeneratedCashVoucherRemarks(voucher.lineEntries ?? []);

  return {
    ...voucher,
    sourceModule: voucher.sourceModule ?? "",
    cashAdvanceReimbursementId: voucher.cashAdvanceReimbursementId,
    fundId: voucher.fundId,
    fundSourcePurpose: voucher.fundSourcePurpose,
    paymentDetails: normalizePaymentDetails(voucher.paymentDetails ?? createEmptyPaymentDetails()),
    attachments: removeLegacyDemoAttachments(voucher.attachments),
    status: getCashVoucherDisplayStatus(voucher.status),
    history: voucher.history?.length > 0 ? voucher.history.map(normalizeCashVoucherHistoryEntry) : createInitialCashVoucherHistory(voucher),
    createdBy: voucher.createdBy ?? voucher.preparedBy ?? "",
    createdAt,
    lineEntries,
    updatedBy: voucher.updatedBy ?? voucher.preparedBy ?? "",
    updatedAt,
  };
}

export function getCashVoucherDisplayAmount(voucher: CashVoucherRecord | undefined, fallbackAmount = 0) {
  const cashEntry = voucher?.lineEntries?.find((entry) => {
    const accountName = entry.accountName.trim().toLowerCase();

    return (
      entry.id.startsWith("auto-credit-") ||
      accountName === "cash on hand" ||
      accountName.startsWith("cash in bank")
    );
  });
  const cashAmount = Number(cashEntry?.credit ?? 0);
  const disburseAmount = Number(voucher?.disburseAmount ?? 0);

  if (Number.isFinite(cashAmount) && cashAmount > 0) {
    return roundCurrency(cashAmount);
  }

  return Number.isFinite(disburseAmount) && disburseAmount > 0
    ? roundCurrency(disburseAmount)
    : voucher?.amount ?? fallbackAmount;
}

function normalizeGeneratedCashVoucherRemarks(entries: CashVoucherLineEntry[]) {
  const sourceEntry = entries.find((entry) => !isGeneratedCashVoucherLineEntry(entry));
  const sourceRemarks = (sourceEntry?.particulars || sourceEntry?.remarks || "").trim();
  const sourceCreatedRemarks = sourceEntry?.accountName.trim() ?? "";
  const hasUserRemarks = sourceRemarks !== "" && sourceRemarks !== sourceCreatedRemarks;

  if (!hasUserRemarks) {
    return entries;
  }

  return entries.map((entry) => {
    const entryRemarks = entry.particulars || entry.remarks || "";
    if (!isGeneratedCashVoucherLineEntry(entry) || !hasGeneratedCashVoucherRemarkPrefix(entryRemarks)) {
      return entry;
    }

    const nextRemarks = stripGeneratedCashVoucherRemarkPrefix(entryRemarks, sourceRemarks);
    return {
      ...entry,
      particulars: nextRemarks,
      remarks: nextRemarks,
    };
  });
}

function isGeneratedCashVoucherLineEntry(entry: CashVoucherLineEntry) {
  const accountName = entry.accountName.trim().toLowerCase();

  return (
    entry.id.startsWith("auto-input-vat-") ||
    entry.id.startsWith("auto-ewt-") ||
    entry.id.startsWith("auto-credit-") ||
    accountName === "input vat" ||
    accountName === "expanded withholding tax" ||
    accountName === "cash on hand" ||
    accountName.startsWith("cash in bank")
  );
}

function hasGeneratedCashVoucherRemarkPrefix(remarks: string) {
  const trimmedRemarks = remarks.trim();

  return getGeneratedCashVoucherRemarkPrefixPatterns().some((pattern) => pattern.test(trimmedRemarks));
}

function stripGeneratedCashVoucherRemarkPrefix(remarks: string, fallbackRemarks: string) {
  const trimmedRemarks = remarks.trim();

  for (const pattern of getGeneratedCashVoucherRemarkPrefixPatterns()) {
    if (pattern.test(trimmedRemarks)) {
      return trimmedRemarks.replace(pattern, "").trim() || fallbackRemarks;
    }
  }

  return trimmedRemarks || fallbackRemarks;
}

function getGeneratedCashVoucherRemarkPrefixPatterns() {
  return [
    /^Input VAT\s*-\s*/i,
    /^EWT\s*-\s*/i,
    /^Expanded Withholding Tax\s*-\s*/i,
    /^Settlement via .*?\s*-\s*/i,
    /^Settlement(?:\s+for.*?)?(?:\s+via.*?)?$/i,
  ];
}

export function createCashVoucherFormValues(
  transaction?: CashVoucherTransactionRecord,
  voucher?: CashVoucherRecord,
): CashVoucherFormValues {
  if (voucher) {
    const voucherGrossAmount = getCashVoucherSourceGrossTotal(voucher.lineEntries) || voucher.amount;

    return {
      transactionId: voucher.transactionId,
      voucherNo: voucher.voucherNo,
      voucherDate: voucher.voucherDate,
      paymentMethod: voucher.paymentMethod,
      disbursementType: voucher.disbursementType,
      currency: voucher.currency,
      exchangeRate: String(voucher.exchangeRate ?? "1.00"),
      costCenter: voucher.projectCode ?? voucher.costCenter,
      projectCode: voucher.projectCode ?? voucher.costCenter,
      projectName: voucher.projectName ?? transaction?.projectName ?? transaction?.department ?? "",
      partyCode: voucher.partyCode,
      partyName: voucher.partyName,
      amount: voucherGrossAmount.toFixed(2),
      taxRate: voucher.taxRate,
      taxDetails: syncTaxDetailsAmount(voucher.taxDetails, voucher.taxDetails?.atcTreatment === "Gross Up" ? voucher.taxDetails.amount : voucherGrossAmount, voucher.taxRate),
      remarks: voucher.remarks,
      sourceModule: voucher.sourceModule ?? "",
    cashAdvanceReimbursementId: voucher.cashAdvanceReimbursementId,
    fundId: voucher.fundId,
    fundSourcePurpose: voucher.fundSourcePurpose,
      voucherReferenceNo: voucher.voucherReferenceNo,
      invoiceReferenceNo: voucher.invoiceReferenceNo,
      paymentDueDate: voucher.paymentDueDate,
      paymentDetails: voucher.paymentDetails,
      preparedBy: voucher.preparedBy,
      status: voucher.status,
      lineEntries: ensureCashVoucherLineEntries(voucher.lineEntries),
      attachments: removeLegacyDemoAttachments(voucher.attachments),
    };
  }

  return {
    taxRate: transaction ? getDefaultTaxRate() : "0%",
    taxDetails: transaction ? createDefaultTransactionTaxDetails(transaction) : createTaxDetails(0, "0%"),
    transactionId: transaction?.id ?? "",
    voucherNo: "",
    voucherDate: todayDateValue(),
    paymentMethod: transaction?.paymentMethod ?? "",
    disbursementType: transaction?.disbursementType ?? "",
    currency: transaction?.currency ?? "PHP",
    exchangeRate: "1.00",
    costCenter: transaction?.projectCode ?? transaction?.costCenter ?? "",
    projectCode: transaction?.projectCode ?? transaction?.costCenter ?? "",
    projectName: transaction?.projectName ?? transaction?.department ?? "",
    partyCode: getCashVoucherPartyCode(transaction?.payee ?? ""),
    partyName: transaction?.payee ?? "",
    amount: transaction ? transaction.amount.toFixed(2) : "",
    remarks: transaction?.purpose ?? "",
    sourceModule: "",
    voucherReferenceNo: "",
    invoiceReferenceNo: "",
    paymentDueDate: transaction?.paymentDueDate ?? todayDateValue(),
    paymentDetails: createEmptyPaymentDetails(),
    preparedBy: "Finance Shared Services",
    status: CashVoucherStatuses.Open,
    lineEntries: transaction
      ? ensureCashVoucherLineEntries(createAutoCashVoucherLineEntries(transaction))
      : [createBlankCashVoucherLineEntry()],
    attachments: [],
  };
}

function getCashVoucherSourceGrossTotal(entries: CashVoucherLineEntry[]) {
  return entries
    .filter((entry) => !isGeneratedCashVoucherLineEntry(entry))
    .reduce((sum, entry) => {
      const grossAmount = Number(entry.taxDetails?.grossAmount || entry.debit || 0);

      return sum + grossAmount;
    }, 0);
}

export function createCashVoucherStatusHistoryEntry(
  status: CashVoucherStatus,
  voucherNo: string,
  createdAt = new Date().toISOString(),
): CashVoucherHistoryEntry {
  return {
    id: `cv-history-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    action: getCashVoucherHistoryAction(status),
    actor: "Current User",
    createdAt,
    description: getCashVoucherHistoryDescription(status, voucherNo),
    status,
  };
}

export function createAutoCashVoucherLineEntries(
  transaction: CashVoucherTransactionRecord,
  bankAccount?: CashVoucherBankAccount | null,
  paymentAccount?: CashVoucherPaymentAccount | null,
  accountOptions: CashVoucherGeneratedAccountOptions = {},
): CashVoucherLineEntry[] {
  const bankPaymentAccount = bankAccount ?? null;
  const amount = transaction.amount;
  const debitAccount = getDebitAccountTemplate(transaction);
  const creditAccount = getCreditAccountTemplate(transaction, bankPaymentAccount, paymentAccount, accountOptions.cashAccount);
  const taxProfile = getDefaultTaxProfile();
  const taxDetails = createCashVoucherTaxDetails({
    amount,
    ...taxProfile,
  });
  const refId = transaction.transactionNo || transaction.id;
  const generatedRemarks = createAutoCashVoucherGeneratedRemarks(transaction.purpose, debitAccount.accountName, transaction.paymentMethod);
  const commonFields = {
    partyCode: getCashVoucherPartyCode(transaction.payee),
    partyName: transaction.payee,
    refId,
    responsibilityCenter: transaction.costCenter,
  };
  const entries: CashVoucherLineEntry[] = [
    {
      id: `auto-expense-${transaction.id}`,
      accountCode: debitAccount.accountCode,
      accountName: debitAccount.accountName,
      atcCode: "",
      particulars: transaction.purpose || debitAccount.accountName,
      remarks: transaction.purpose || debitAccount.accountName,
      ...commonFields,
      debit: taxDetails.netAmount,
      credit: 0,
      taxRate: taxProfile.vatPercent > 0 ? `${taxProfile.vatPercent}%` : "0%",
      taxDetails: {
        ...taxDetails,
        ...commonFields,
      },
      vatType: taxProfile.vatCode,
      status: "Balanced",
    },
  ];

  if (taxDetails.vatAmount > 0) {
    entries.push({
      id: `auto-input-vat-${transaction.id}`,
      accountCode: accountOptions.inputVatAccount?.accountCode ?? "",
      accountName: accountOptions.inputVatAccount?.accountName ?? "",
      atcCode: "",
      particulars: generatedRemarks.inputVat,
      remarks: generatedRemarks.inputVat,
      ...commonFields,
      debit: taxDetails.vatAmount,
      credit: 0,
      taxRate: "0%",
      taxDetails: {
        ...createTaxDetails(taxDetails.vatAmount, "0%"),
        ...commonFields,
      },
      vatType: "Input VAT",
      status: "Balanced",
    });
  }

  if (taxDetails.atcAmount > 0) {
    entries.push({
      id: `auto-ewt-${transaction.id}`,
      accountCode: accountOptions.withholdingTaxAccount?.accountCode ?? "",
      accountName: accountOptions.withholdingTaxAccount?.accountName ?? "",
      atcCode: taxDetails.atcCode,
      particulars: generatedRemarks.ewt,
      remarks: generatedRemarks.ewt,
      ...commonFields,
      debit: 0,
      credit: taxDetails.atcAmount,
      taxRate: "0%",
      taxDetails: {
        ...createTaxDetails(taxDetails.atcAmount, "0%"),
        ...commonFields,
      },
      vatType: "EWT",
      status: "Balanced",
    });
  }

  entries.push({
    id: `auto-credit-${transaction.id}`,
    accountCode: creditAccount.accountCode,
    accountName: creditAccount.accountName,
    atcCode: "",
    particulars: generatedRemarks.settlement,
    remarks: generatedRemarks.settlement,
    ...commonFields,
    debit: 0,
    credit: taxDetails.amount,
    taxRate: "0%",
    taxDetails: {
      ...createTaxDetails(taxDetails.amount, "0%"),
      ...commonFields,
    },
    vatType: "",
    status: "Balanced",
  });

  return entries;
}

function createAutoCashVoucherGeneratedRemarks(headerRemarks: string, expenseName: string, paymentMethod: string) {
  const remarks = headerRemarks.trim();

  if (remarks) {
    return {
      ewt: remarks,
      inputVat: remarks,
      settlement: remarks,
    };
  }

  const expenseSummary = expenseName.trim();
  const settlementMethod = paymentMethod.trim() || "Cash";

  return {
    ewt: expenseSummary ? `EWT - ${expenseSummary}` : "EWT",
    inputVat: expenseSummary ? `Input VAT - ${expenseSummary}` : "Input VAT",
    settlement: expenseSummary ? `Settlement via ${settlementMethod} - ${expenseSummary}` : `Settlement via ${settlementMethod}`,
  };
}

export function applyBankAccountToPaymentDetails(
  paymentDetails: CashVoucherPaymentDetails,
  bankAccount: CashVoucherBankAccount | null,
): CashVoucherPaymentDetails {
  if (!bankAccount) {
    return {
      ...paymentDetails,
      bankAccountCode: "",
      bankAccountTitle: "",
    };
  }

  return {
    ...paymentDetails,
    bankAccountCode: bankAccount.accountCode,
    bankAccountTitle: bankAccount.accountTitle,
    bankAccountName: bankAccount.accountName,
    bankAccountNo: bankAccount.accountNo,
    bankBranch: bankAccount.branch,
    bankName: bankAccount.bankName,
  };
}

export function createTaxDetails(amount: number, taxRate: string): CashVoucherTaxDetails {
  const roundedAmount = roundCurrency(amount);
  const sign = roundedAmount < 0 ? -1 : 1;
  const absoluteAmount = Math.abs(roundedAmount);
  const vatPercent = parseTaxPercent(taxRate);
  const taxBaseAmount = vatPercent === 12 ? absoluteAmount / 1.12 : absoluteAmount;
  const vatAmount = roundCurrency(sign * (vatPercent === 12 ? taxBaseAmount * 0.12 : (absoluteAmount * vatPercent) / 100));
  const atcPercent = 0;
  const atcAmount = 0;
  const netAmount = roundCurrency(sign * Math.max(absoluteAmount - Math.abs(vatAmount), 0));
  const totalPayable = roundCurrency(sign * Math.max(absoluteAmount - Math.abs(atcAmount), 0));

  return {
    code: "",
    name: "",
    responsibilityCenter: "",
    refId: "",
    vatType: "",
    grossAmount: roundedAmount,
    netAmount,
    vatCode: taxRate !== "0%" ? `VAT-${taxRate.replace("%", "")}` : "",
    vatPercent,
    vatAmount,
    atcCode: "",
    atcPercent,
    atcAmount,
    amount: totalPayable,
  };
}

export function syncTaxDetailsAmount(currentTaxDetails: CashVoucherTaxDetails | undefined, amount: number, taxRate: string) {
  const roundedAmount = roundCurrency(amount);
  const sign = roundedAmount < 0 ? -1 : 1;
  const absoluteAmount = Math.abs(roundedAmount);
  const baseTaxDetails = currentTaxDetails ?? createTaxDetails(amount, taxRate);
  const vatPercent = baseTaxDetails.vatCode || baseTaxDetails.vatPercent > 0 ? baseTaxDetails.vatPercent : parseTaxPercent(taxRate);
  const calculated = calculateAtcTreatmentAmounts(absoluteAmount, baseTaxDetails.atcPercent, vatPercent === 12 ? vatPercent : 0, baseTaxDetails.atcTreatment);
  const grossAmount = roundCurrency(sign * calculated.grossAmount);
  const grossAbsoluteAmount = Math.abs(grossAmount);
  const taxBaseAmount = vatPercent === 12 ? grossAbsoluteAmount / 1.12 : grossAbsoluteAmount;
  const vatAmount = roundCurrency(sign * (vatPercent === 12 ? taxBaseAmount * 0.12 : (grossAbsoluteAmount * vatPercent) / 100));
  const atcAmount = roundCurrency(sign * calculated.atcAmount);
  const netAmount = roundCurrency(sign * Math.max(grossAbsoluteAmount - Math.abs(vatAmount), 0));
  const totalPayable = roundCurrency(sign * calculated.payableAmount);

  return {
    ...baseTaxDetails,
    grossAmount,
    netAmount,
    vatPercent,
    vatAmount,
    atcAmount,
    amount: totalPayable,
  };
}

function createCashVoucherTaxDetails({
  amount,
  atcCode = "",
  atcPercent = 0,
  vatCode = "",
  vatPercent = 0,
}: {
  amount: number;
  atcCode?: string;
  atcPercent?: number;
  vatCode?: string;
  vatPercent?: number;
}): CashVoucherTaxDetails {
  const roundedAmount = roundCurrency(amount);
  const sign = roundedAmount < 0 ? -1 : 1;
  const absoluteAmount = Math.abs(roundedAmount);
  const taxBaseAmount = vatPercent === 12 ? absoluteAmount / 1.12 : absoluteAmount;
  const vatAmount = roundCurrency(sign * (vatPercent === 12 ? taxBaseAmount * 0.12 : (absoluteAmount * vatPercent) / 100));
  const atcAmount = roundCurrency(sign * ((taxBaseAmount * atcPercent) / 100));

  return {
    code: "",
    name: "",
    responsibilityCenter: "",
    refId: "",
    vatType: vatCode,
    grossAmount: roundedAmount,
    netAmount: roundCurrency(sign * Math.max(absoluteAmount - Math.abs(vatAmount), 0)),
    vatCode,
    vatPercent,
    vatAmount,
    atcCode,
    atcPercent,
    atcAmount,
    amount: roundCurrency(sign * Math.max(absoluteAmount - Math.abs(atcAmount), 0)),
  };
}

export function formatTaxRateSummary(taxDetails: CashVoucherTaxDetails) {
  const vatLabel = taxDetails.vatPercent > 0 ? `VAT ${taxDetails.vatPercent}%` : "";
  const ewtLabel = taxDetails.atcPercent > 0 ? ` / EWT ${taxDetails.atcPercent}%` : "";

  return `${vatLabel}${ewtLabel}`;
}

export function createAttachmentPlaceholders(): CashVoucherAttachment[] {
  return [];
}

export function formatCurrency(amount: number) {
  return formatCurrencyValue(amount);
}

export function formatDateLabel(value: string) {
  if (!value) {
    return "-";
  }

  const date = parseFlexibleDate(value);
  if (!date || Number.isNaN(date.getTime())) {
    return value.trim() || "-";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function getCashVoucherDisplayStatus(status: string): CashVoucherDisplayStatus {
  const normalizedStatus = status
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");

  if (normalizedStatus === "DRAFT") {
    return CashVoucherStatuses.Draft;
  }

  if (normalizedStatus === "FOR_APPROVAL") {
    return CashVoucherStatuses.ForApproval;
  }

  if (normalizedStatus === "APPROVED" || normalizedStatus === "POSTED") {
    return CashVoucherStatuses.Posted;
  }

  if (normalizedStatus === "DISAPPROVED" || normalizedStatus === "REJECTED") {
    return CashVoucherStatuses.Disapproved;
  }

  if (normalizedStatus === "CANCELLED" || normalizedStatus === "CANCELED") {
    return CashVoucherStatuses.Cancelled;
  }

  if (status === CashVoucherStatuses.Draft || status === CashVoucherStatuses.Open) {
    return CashVoucherStatuses.Draft;
  }

  if (status === "Pending Review" || status === "Pending" || status === "Active") {
    return CashVoucherStatuses.ForApproval;
  }

  if (status === "Rejected") {
    return CashVoucherStatuses.Disapproved;
  }

  if (status === "Approved") {
    return CashVoucherStatuses.Posted;
  }

  if (
    status === CashVoucherStatuses.Draft ||
    status === CashVoucherStatuses.ForApproval ||
    status === CashVoucherStatuses.Posted ||
    status === CashVoucherStatuses.Disapproved ||
    status === CashVoucherStatuses.Cancelled
  ) {
    return status;
  }

  return CashVoucherStatuses.Draft;
}

function createInitialCashVoucherHistory(
  voucher: Pick<CashVoucherRecord, "voucherNo" | "voucherDate" | "status">,
): CashVoucherHistoryEntry[] {
  const createdStatus = voucher.status === CashVoucherStatuses.Draft ? CashVoucherStatuses.Draft : CashVoucherStatuses.ForApproval;
  const createdAt = createCashVoucherHistoryDate(voucher.voucherDate, 8);
  const history: CashVoucherHistoryEntry[] = [
    {
      id: `cv-history-${voucher.voucherNo}-created`,
      action: "Created",
      actor: "System",
      createdAt,
      description: `CashVoucher voucher ${voucher.voucherNo} was created.`,
      status: createdStatus,
    },
  ];

  if (voucher.status !== createdStatus) {
    history.push(
      createCashVoucherStatusHistoryEntry(voucher.status, voucher.voucherNo, createCashVoucherHistoryDate(voucher.voucherDate, 9)),
    );
  }

  return history;
}

function normalizeCashVoucherHistoryEntry(entry: CashVoucherHistoryEntry): CashVoucherHistoryEntry {
  const status = getCashVoucherDisplayStatus(entry.status);

  return {
    id: entry.id || `cv-history-${Date.now()}`,
    action: entry.action || getCashVoucherHistoryAction(status),
    actor: entry.actor || "System",
    createdAt: entry.createdAt || new Date().toISOString(),
    description: entry.description || getCashVoucherHistoryDescription(status, "this cash voucher"),
    status,
  };
}

function createCashVoucherHistoryDate(voucherDate: string, hour: number) {
  const date = voucherDate || new Date().toISOString().slice(0, 10);

  return `${date}T${hour.toString().padStart(2, "0")}:00:00.000Z`;
}

function getCashVoucherHistoryAction(status: CashVoucherStatus) {
  if (status === CashVoucherStatuses.Posted) {
    return CashVoucherStatuses.Posted;
  }

  if (status === CashVoucherStatuses.Disapproved) {
    return CashVoucherStatuses.Disapproved;
  }

  if (status === CashVoucherStatuses.Cancelled) {
    return CashVoucherStatuses.Cancelled;
  }

  if (status === CashVoucherStatuses.ForApproval) {
    return CashVoucherStatuses.ForApproval;
  }

  return "Updated";
}

function getCashVoucherHistoryDescription(status: CashVoucherStatus, voucherNo: string) {
  if (status === CashVoucherStatuses.Posted) {
    return `${voucherNo} was posted for disbursement processing.`;
  }

  if (status === CashVoucherStatuses.Disapproved) {
    return `${voucherNo} was disapproved and returned for review.`;
  }

  if (status === CashVoucherStatuses.Cancelled) {
    return `${voucherNo} was cancelled.`;
  }

  if (status === CashVoucherStatuses.Draft) {
    return `${voucherNo} was restored to Draft.`;
  }

  return `${voucherNo} was returned for approval.`;
}

function todayDateValue() {
  return new Date().toISOString().slice(0, 10);
}

function getDebitAccountTemplate(transaction: CashVoucherTransactionRecord) {
  if (transaction.disbursementType === "Vendor Payment") {
    return {
      accountCode: "5010-001",
      accountName: "Office Supplies Expense",
    };
  }

  if (transaction.disbursementType === "Operating Expense") {
    return {
      accountCode: "6050-010",
      accountName: "Operating Expense",
    };
  }

  if (transaction.disbursementType === "Reimbursement") {
    return {
      accountCode: "6150-017",
      accountName: "Travel and Transportation",
    };
  }

  return {
    accountCode: "1505-020",
    accountName: "Capital Expenditure in Progress",
  };
}

function getCreditAccountTemplate(
  transaction: CashVoucherTransactionRecord,
  bankAccount?: CashVoucherBankAccount | null,
  paymentAccount?: CashVoucherPaymentAccount | null,
  cashAccount?: CashVoucherGeneratedAccount | null,
) {
  if (bankAccount) {
    return {
      accountCode: bankAccount.accountCode,
      accountName: bankAccount.accountTitle,
    };
  }

  if (paymentAccount?.type === "Cash") {
    return {
      accountCode: cashAccount?.accountCode ?? "",
      accountName: cashAccount?.accountName ?? "",
    };
  }

  // A Cash Voucher always settles in cash: without a bank account it uses the cash account.
  if (cashAccount) {
    return {
      accountCode: cashAccount?.accountCode ?? "",
      accountName: cashAccount?.accountName ?? "",
    };
  }

  return {
    accountCode: "",
    accountName: "Cash in Bank",
  };
}

function getDefaultTaxRate() {
  const taxProfile = getDefaultTaxProfile();

  return taxProfile.vatPercent > 0 ? `${taxProfile.vatPercent}%` : "0%";
}

function createDefaultTransactionTaxDetails(transaction: CashVoucherTransactionRecord) {
  return createCashVoucherTaxDetails({
    amount: transaction.amount,
    ...getDefaultTaxProfile(),
  });
}

function getDefaultTaxProfile() {
  return {
    atcCode: "",
    atcPercent: 0,
    vatCode: "",
    vatPercent: 0,
  };
}

export function createEmptyPaymentDetails(): CashVoucherPaymentDetails {
  return {
    bankAccountCode: "",
    bankAccountName: "",
    bankAccountNo: "",
    bankAccountTitle: "",
    bankBranch: "",
    bankName: "",
    checkDate: "",
    checkNo: "",
    checkStatus: "",
    isMultiCheckNumber: false,
    payee: "",
    paymentReferenceNo: "",
    transferAccountName: "",
    transferAccountNo: "",
    transferToBank: "",
    transferTo: "",
  };
}

function normalizePaymentDetails(paymentDetails: CashVoucherPaymentDetails): CashVoucherPaymentDetails {
  return {
    bankAccountCode: paymentDetails.bankAccountCode?.trim() ?? "",
    bankAccountName: paymentDetails.bankAccountName.trim(),
    bankAccountNo: paymentDetails.bankAccountNo.trim(),
    bankAccountTitle: paymentDetails.bankAccountTitle?.trim() ?? "",
    bankBranch: paymentDetails.bankBranch.trim(),
    bankName: paymentDetails.bankName.trim(),
    checkDate: paymentDetails.checkDate,
    checkNo: paymentDetails.checkNo.trim(),
    checkStatus: paymentDetails.checkStatus?.trim() ?? "",
    isMultiCheckNumber: Boolean(paymentDetails.isMultiCheckNumber),
    payee: paymentDetails.payee?.trim() ?? "",
    paymentReferenceNo: paymentDetails.paymentReferenceNo.trim(),
    transferAccountName: paymentDetails.transferAccountName?.trim() ?? "",
    transferAccountNo: paymentDetails.transferAccountNo?.trim() ?? "",
    transferToBank: paymentDetails.transferToBank?.trim() ?? "",
    transferTo: paymentDetails.transferTo?.trim() ?? "",
  };
}

function getCashVoucherPartyCode(partyName: string) {
  void partyName;
  return "";
}

export function getPettyCashReplenishmentReference(referenceText: string) {
  return (
    referenceText
      .split(/[;,]/)
      .map((reference) => reference.trim())
      .find((reference) => /^PCR:/i.test(reference))
      ?.slice(4)
      .trim() ?? ""
  );
}

export function getRevolvingFundReplenishmentReference(referenceText: string) {
  return (
    referenceText
      .split(/[;,]/)
      .map((reference) => reference.trim())
      .find((reference) => /^RFR:/i.test(reference))
      ?.slice(4)
      .trim() ?? ""
  );
}

export function getCashAdvanceReference(referenceText: string) {
  return (
    referenceText
      .split(/[;,]/)
      .map((reference) => reference.trim())
      .find((reference) => /^CA:/i.test(reference))
      ?.split(":")
      .slice(1)
      .join(":")
      .trim() ?? ""
  );
}
