import type { ModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";
import { isCashAdvanceReimbursementEntry } from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherCopyFromData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import {
  AccountingPartyFallbackValuePrefix,
  DefaultDisbursementEntryColumnOrder,
  DefaultExpenseEntryColumnOrder,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryConstants";
import {
  createBlankDisbursementLineEntry,
  createTaxDetails,
  syncTaxDetailsAmount,
} from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherData";
import type {
  DisbursementEntryColumnId,
  ExpenseEntryColumnId,
  GeneratedAccountingAccount,
  GeneratedAccountingAccountMap,
} from "@gr8books/frontend/products/books/types/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryTypes";
import type {
  DisbursementLineEntry,
  DisbursementVoucherBankAccount,
} from "@gr8books/frontend/products/books/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import type { DisbursementType } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeTypes";
import type { DisbursementTypeOptionResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type { ModuleDataEntryClearAction } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";
import { calculateFitColumnWidth } from "@gr8books/frontend/shared/utils/entry-table-state.util";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";

export function createAccountingChartAccountOptions(
  _entries: DisbursementLineEntry[],
  chartAccounts: ModuleChartAccount[],
): ModuleChartAccount[] {
  void _entries;
  return chartAccounts;
}

export function createDefaultAccountExpenseOptions(
  defaultAccounts: DisbursementType[] | DisbursementTypeOptionResponseDto[] = [],
): ModuleChartAccount[] {
  return (defaultAccounts as Array<DisbursementType | DisbursementTypeOptionResponseDto>).flatMap((account) => {
    if ("generatedAccounts" in account && Array.isArray(account.generatedAccounts)) {
      if (account.status !== "Active" || account.type !== "EXPENSE") {
        return [];
      }
      return account.generatedAccounts
        .filter((generatedAccount) => generatedAccount.role === "EXPENSE" && generatedAccount.status === "ACTIVE")
        .map<ModuleChartAccount>((generatedAccount) => ({
          accountCategory: generatedAccount.accountNature ?? generatedAccount.role,
          accountName: generatedAccount.accountTitle,
          accountNumber: generatedAccount.accountCode,
          accountType: generatedAccount.accountType ?? "Expenses",
          description: account.disbursementTypeName,
          id: generatedAccount.chartAccountId,
          normalBalance: "Debit",
          statementGroup: "Income Statement",
          statementSection: generatedAccount.accountNature ?? "Default Account Expense",
          status: "Active",
        }));
    }

    const dto = account as DisbursementTypeOptionResponseDto;
    if (dto.status === "ACTIVE" && dto.type === "EXPENSE" && dto.chartAccountId && dto.accountCode && dto.accountTitle) {
      return [
        {
          accountCategory: dto.accountNature ?? dto.type,
          accountName: dto.accountTitle ?? dto.defaultAccountName,
          accountNumber: dto.accountCode ?? "",
          accountType: dto.accountType ?? "Expenses",
          description: dto.defaultAccountName,
          id: dto.chartAccountId ?? dto.id,
          normalBalance: "Debit",
          statementGroup: "Income Statement",
          statementSection: dto.accountNature ?? "Default Account Expense",
          status: "Active",
        },
      ];
    }

    return [];
  });
}

export function normalizeDisbursementLineEntryFields(entry: DisbursementLineEntry): DisbursementLineEntry {
  const taxDetails = entry.taxDetails ?? createTaxDetails(0, "0%");

  return {
    ...entry,
    disbursementType: entry.disbursementType ?? "",
    atcCode: entry.atcCode ?? taxDetails.atcCode ?? "",
    partyCode: entry.partyCode ?? "",
    partyName: entry.partyName ?? "",
    refId: entry.refId ?? taxDetails.refId ?? "",
    responsibilityCenter: entry.responsibilityCenter ?? taxDetails.responsibilityCenter ?? "",
    taxDetails,
    vatType: entry.vatType ?? taxDetails.vatType ?? "",
  };
}

/** Reimbursement Particulars follow the header Remarks until the user edits them on the row. */
export function syncDisbursementReimbursementParticulars(entries: DisbursementLineEntry[], remarks: string, previousRemarks: string) {
  return entries.map((entry) => {
    if (!isCashAdvanceReimbursementEntry(entry)) return entry;
    const current = (entry.particulars ?? entry.remarks ?? "").trim();
    return !current || current === previousRemarks.trim() ? { ...entry, particulars: remarks, remarks } : entry;
  });
}

export function syncDisbursementLineEntryTaxDetails(entry: DisbursementLineEntry): DisbursementLineEntry {
  const amount = parseMoneyNumberInput(entry.taxDetails?.atcTreatment === "Gross Up" ? entry.taxDetails.amount : entry.taxDetails?.grossAmount) || parseMoneyNumberInput(entry.debit) || parseMoneyNumberInput(entry.credit);
  const taxDetails = syncTaxDetailsAmount(
    {
      ...entry.taxDetails,
      atcCode: entry.atcCode ?? entry.taxDetails.atcCode,
      refId: entry.refId ?? entry.taxDetails.refId,
      responsibilityCenter: entry.responsibilityCenter ?? entry.taxDetails.responsibilityCenter,
      vatType: entry.vatType ?? entry.taxDetails.vatType,
    },
    amount,
    String(entry.taxRate || "0%"),
  );

  return {
    ...entry,
    atcCode: taxDetails.atcCode,
    refId: taxDetails.refId,
    responsibilityCenter: taxDetails.responsibilityCenter,
    taxDetails,
    vatType: taxDetails.vatType,
  };
}

export function getAccountingPartyFallbackValue(partyName: string) {
  const normalizedPartyName = partyName.trim().toLowerCase();

  return normalizedPartyName ? `${AccountingPartyFallbackValuePrefix}${normalizedPartyName}` : "";
}

export function isDisbursementEntryColumnId(columnId: string): columnId is DisbursementEntryColumnId {
  return DefaultDisbursementEntryColumnOrder.includes(columnId as DisbursementEntryColumnId);
}

export function isExpenseEntryColumnId(columnId: string): columnId is ExpenseEntryColumnId {
  return DefaultExpenseEntryColumnOrder.includes(columnId as ExpenseEntryColumnId);
}

export function isCashOnHandEntry(entry: DisbursementLineEntry) {
  return entry.id.startsWith("auto-credit-") || entry.id.startsWith("auto-payment-credit-") || entry.id.startsWith("payment-credit-") || entry.id.startsWith("cash-in-hand-");
}

export function isPaymentCreditEntry(entry: DisbursementLineEntry) {
  return (
    isCashOnHandEntry(entry) ||
    entry.id.startsWith("auto-credit-") ||
    entry.id.startsWith("auto-payment-credit-") ||
    entry.id.startsWith("payment-credit-") ||
    entry.id.startsWith("cash-in-hand-") ||
    entry.accountName === "Cash in Bank" ||
    entry.accountName.startsWith("Cash in Bank - ")
  );
}

export function isGeneratedVatEntry(entry: DisbursementLineEntry) {
  return entry.id.startsWith("auto-input-vat-") || entry.accountName.trim().toLowerCase() === "input vat";
}

export function isGeneratedEwtEntry(entry: DisbursementLineEntry) {
  return entry.id.startsWith("auto-ewt-") || entry.accountName.trim().toLowerCase() === "expanded withholding tax";
}

export function isGeneratedAccountingEntry(entry: DisbursementLineEntry) {
  return isPaymentCreditEntry(entry) || isGeneratedVatEntry(entry) || isGeneratedEwtEntry(entry) || isSavedCreditOnlyEntry(entry);
}

/** A saved voucher reloads its payment credit line with a database id; a credit-only line is never a disbursement detail. */
function isSavedCreditOnlyEntry(entry: DisbursementLineEntry) {
  return Number(entry.credit || 0) > 0 && Number(entry.debit || 0) <= 0;
}

export function shouldSyncDisbursementEntryParty(entry: DisbursementLineEntry, previousPartyCode: string, previousPartyName: string) {
  const entryPartyCode = (entry.partyCode ?? "").trim();
  const entryPartyName = (entry.partyName ?? "").trim();

  return (!entryPartyCode && !entryPartyName) || entryPartyCode === previousPartyCode || entryPartyName === previousPartyName;
}

export function applyVoucherPartyToEntryUpdates(
  entry: DisbursementLineEntry | undefined,
  updates: Partial<DisbursementLineEntry>,
  partyCode: string,
  partyName: string,
) {
  const hasAccountUpdate =
    Object.prototype.hasOwnProperty.call(updates, "accountCode") || Object.prototype.hasOwnProperty.call(updates, "accountName");

  if (!hasAccountUpdate || (entry?.partyCode ?? "").trim() || (entry?.partyName ?? "").trim()) {
    return updates;
  }

  return {
    ...updates,
    partyCode,
    partyName,
  };
}

export function createAutomaticAccountingEntries(
  entries: DisbursementLineEntry[],
  options: {
    bankAccount?: DisbursementVoucherBankAccount | null;
    blankRemarksEntryIds?: string[];
    generatedRemarksOverrides?: Record<string, string>;
    isCashPayment?: boolean;
    partyCode?: string;
    partyName?: string;
    paymentMethod: string;
    cashAccount?: GeneratedAccountingAccount;
    inputVatAccount?: GeneratedAccountingAccount;
    inputVatAccountsByTaxCode?: GeneratedAccountingAccountMap;
    withholdingTaxAccount?: GeneratedAccountingAccount;
    withholdingTaxAccountsByCode?: GeneratedAccountingAccountMap;
  },
) {
  const blankRemarksEntryIds = new Set(options.blankRemarksEntryIds ?? []);
  // Callers pass isCashPayment from the Payment Type classification; the method name is never matched.
  const isCash = Boolean(options.isCashPayment);
  const editableExpenseEntries = entries
    .filter((entry) => !isGeneratedAccountingEntry(entry))
    .map((entry) => {
      const normalizedEntry = normalizeDisbursementLineEntryFields(entry);
      const isManualCredit = Number(entry.credit || 0) > 0 && Number(entry.debit || 0) === 0;
      const netEntryAmounts = isManualCredit
        ? { debit: 0, credit: Number(entry.credit || 0) }
        : getSignedAccountingEntryAmounts(normalizedEntry.taxDetails.netAmount, "debit");
      const hasIntentionalBlankRemarks = blankRemarksEntryIds.has(entry.id) && (normalizedEntry.particulars === "" || normalizedEntry.remarks === "");
      const entryText = isCashAdvanceReimbursementEntry(normalizedEntry)
        ? normalizedEntry.particulars ?? normalizedEntry.remarks ?? ""
        : hasIntentionalBlankRemarks ? "" : normalizedEntry.particulars || normalizedEntry.remarks || normalizedEntry.accountName;

      return {
        ...normalizedEntry,
        debit: netEntryAmounts.debit,
        credit: netEntryAmounts.credit,
        particulars: entryText,
        remarks: entryText,
        status: "Balanced" as const,
      };
    });
  const expenseEntriesWithAmount = editableExpenseEntries.filter(
    (entry) =>
      hasNonZeroAccountingAmount(entry.taxDetails.grossAmount) ||
      hasNonZeroAccountingAmount(entry.debit) ||
      hasNonZeroAccountingAmount(entry.credit),
  );

  if (expenseEntriesWithAmount.length === 0) {
    return editableExpenseEntries;
  }

  const existingVatEntry = entries.find(isGeneratedVatEntry);
  const existingEwtEntry = entries.find(isGeneratedEwtEntry);
  const existingCreditEntry = entries.find(isPaymentCreditEntry);

  const totalDisbursementAmount = expenseEntriesWithAmount.reduce((sum, entry) => sum + Number(entry.taxDetails.amount || 0), 0);
  const settlementAccountName = isCash
    ? options.cashAccount?.accountName || options.paymentMethod.trim() || "Cash"
    : options.bankAccount?.accountTitle || options.paymentMethod.trim() || "Payment";
  const generatedRemarks = createGeneratedAccountingRemarks(
    expenseEntriesWithAmount,
    settlementAccountName,
    blankRemarksEntryIds,
  );
  const generatedEntries: DisbursementLineEntry[] = expenseEntriesWithAmount.flatMap((expenseEntry) => {
    const rowRemarks = createGeneratedAccountingRemarks([expenseEntry], settlementAccountName, blankRemarksEntryIds);
    const commonFields = {
      partyCode: expenseEntry.partyCode ?? "",
      partyName: expenseEntry.partyName ?? "",
      refId: expenseEntry.refId ?? "",
      responsibilityCenter: expenseEntry.responsibilityCenter ?? "",
    };
    const rowEntries: DisbursementLineEntry[] = [];
    const vatAmount = Number(expenseEntry.taxDetails.vatAmount || 0);

    if (hasNonZeroAccountingAmount(vatAmount)) {
      const vatCode = expenseEntry.taxDetails.vatCode || expenseEntry.vatType || "";
      const existingRowVatEntry = entries.find((entry) => entry.id === `auto-input-vat-${expenseEntry.id}`) ?? existingVatEntry;
      const inputVatAccount = findGeneratedAccountingAccount(options.inputVatAccountsByTaxCode, vatCode) ?? options.inputVatAccount;
      const accountCode = inputVatAccount?.accountCode || existingRowVatEntry?.accountCode || "";
      const accountName = inputVatAccount?.accountName || existingRowVatEntry?.accountName || (accountCode ? "Input VAT" : "");
      const vatText = options.generatedRemarksOverrides?.["auto-input-vat-current"] ?? rowRemarks.inputVat;

      rowEntries.push({
        ...createBlankDisbursementLineEntry(),
        ...commonFields,
        accountCode,
        accountName,
        debit: getSignedAccountingEntryAmounts(vatAmount, "debit").debit,
        credit: getSignedAccountingEntryAmounts(vatAmount, "debit").credit,
        id: `auto-input-vat-${expenseEntry.id}`,
        particulars: vatText,
        remarks: vatText,
        taxDetails: {
          ...createTaxDetails(vatAmount, "0%"),
          ...commonFields,
          vatCode,
          vatPercent: expenseEntry.taxDetails.vatPercent ?? 0,
          vatType: vatCode,
        },
        taxRate: "0%",
        vatType: vatCode,
        vatTypeId: expenseEntry.vatTypeId,
        status: "Balanced",
      });
    }

    const atcAmount = Number(expenseEntry.taxDetails.atcAmount || 0);
    if (hasNonZeroAccountingAmount(atcAmount)) {
      const atcCode = expenseEntry.taxDetails.atcCode ?? "";
      const withholdingTaxAccount =
        findGeneratedAccountingAccount(options.withholdingTaxAccountsByCode, atcCode) ?? options.withholdingTaxAccount;
      const existingRowEwtEntry = entries.find((entry) => entry.id === `auto-ewt-${expenseEntry.id}`) ?? existingEwtEntry;
      const accountCode = withholdingTaxAccount?.accountCode || existingRowEwtEntry?.accountCode || "";
      const accountName = withholdingTaxAccount?.accountName || existingRowEwtEntry?.accountName || (accountCode ? "Expanded Withholding Tax" : "");
      const ewtText = options.generatedRemarksOverrides?.["auto-ewt-current"] ?? rowRemarks.ewt;

      rowEntries.push({
        ...createBlankDisbursementLineEntry(),
        ...commonFields,
        accountCode,
        accountName,
        atcCode,
        atcId: expenseEntry.atcId,
        debit: getSignedAccountingEntryAmounts(atcAmount, "credit").debit,
        credit: getSignedAccountingEntryAmounts(atcAmount, "credit").credit,
        id: `auto-ewt-${expenseEntry.id}`,
        particulars: ewtText,
        remarks: ewtText,
        taxDetails: {
          ...createTaxDetails(atcAmount, "0%"),
          ...commonFields,
          atcCode,
        },
        taxRate: "0%",
        vatType: "EWT",
        status: "Balanced",
      });
    }

    return rowEntries;
  });

  if (hasNonZeroAccountingAmount(totalDisbursementAmount) && (isCash || options.bankAccount)) {
    const creditAccount = isCash
      ? {
          accountCode: options.cashAccount?.accountCode ?? "",
          accountName: options.cashAccount?.accountName ?? "",
        }
      : {
          accountCode: options.bankAccount?.accountCode ?? "",
          accountName: options.bankAccount?.accountTitle ?? "",
        };
    const accountCode = creditAccount.accountCode || existingCreditEntry?.accountCode || "";
    const accountName = creditAccount.accountName || existingCreditEntry?.accountName || "";
    const paymentEntryAmounts = getSignedAccountingEntryAmounts(totalDisbursementAmount, "credit");
    const reimbursementEntry = expenseEntriesWithAmount.find((entry) => isCashAdvanceReimbursementEntry(entry));
    const settlementText = reimbursementEntry ? reimbursementEntry.particulars :
      options.generatedRemarksOverrides?.["auto-payment-credit-current"] ??
        options.generatedRemarksOverrides?.["auto-credit-current"] ?? generatedRemarks.settlement;

    generatedEntries.push({
      ...createBlankDisbursementLineEntry(),
      partyCode: options.partyCode?.trim() || expenseEntriesWithAmount[0]?.partyCode || "",
      partyName: options.partyName?.trim() || expenseEntriesWithAmount[0]?.partyName || "",
      refId: expenseEntriesWithAmount[0]?.refId ?? "",
      responsibilityCenter: expenseEntriesWithAmount[0]?.responsibilityCenter ?? "",
      accountCode,
      accountName,
      debit: paymentEntryAmounts.debit,
      credit: paymentEntryAmounts.credit,
      id: "auto-credit-current",
      particulars: settlementText,
      remarks: settlementText,
      taxDetails: {
        ...createTaxDetails(totalDisbursementAmount, "0%"),
      },
      taxRate: "0%",
      vatType: "",
      status: "Balanced",
    });
  }

  const generatedDebitEntries = generatedEntries.filter(
    (entry) => !isGeneratedEwtEntry(entry) && !isPaymentCreditEntry(entry),
  );
  const generatedCreditEntries = generatedEntries.filter(
    (entry) => isGeneratedEwtEntry(entry) || isPaymentCreditEntry(entry),
  );
  const generatedVatEntryIds = new Set<string>();
  const orderedDebitEntries = editableExpenseEntries.flatMap((expenseEntry) => {
    const vatEntry = generatedDebitEntries.find((entry) => entry.id === `auto-input-vat-${expenseEntry.id}`);
    if (!vatEntry) return [expenseEntry];

    generatedVatEntryIds.add(vatEntry.id);
    return [expenseEntry, vatEntry];
  });

  orderedDebitEntries.push(...generatedDebitEntries.filter((entry) => !generatedVatEntryIds.has(entry.id)));

  return [...orderedDebitEntries, ...generatedCreditEntries];
}

function findGeneratedAccountingAccount(
  accountByKey: GeneratedAccountingAccountMap | undefined,
  key: string | undefined,
): GeneratedAccountingAccount | undefined {
  const normalizedKey = key?.trim();
  return normalizedKey ? accountByKey?.[normalizedKey] : undefined;
}

function createGeneratedAccountingRemarks(
  entries: DisbursementLineEntry[],
  settlementAccountName: string,
  blankRemarksEntryIds: Set<string>,
) {
  const userRemarksSummary = createUniqueRemarksSummary(
    entries.map((entry) => {
      if (blankRemarksEntryIds.has(entry.id)) {
        return "";
      }

      const remarks = (entry.particulars || entry.remarks || "").trim();
      const createdRemarks = entry.accountName.trim();

      return remarks && remarks !== createdRemarks ? remarks : "";
    }),
  );

  if (userRemarksSummary) {
    return {
      ewt: userRemarksSummary,
      inputVat: userRemarksSummary,
      settlement: userRemarksSummary,
    };
  }

  const expenseSummary = createUniqueRemarksSummary(entries.map((entry) => entry.accountName.trim()));

  return {
    ewt: expenseSummary ? `EWT - ${expenseSummary}` : "EWT",
    inputVat: expenseSummary ? `Input VAT - ${expenseSummary}` : "Input VAT",
    settlement: expenseSummary ? `${settlementAccountName} - ${expenseSummary}` : settlementAccountName,
  };
}

function createUniqueRemarksSummary(remarks: string[]) {
  return remarks.map((remark) => remark.trim()).filter((remark, index, list) => remark && list.indexOf(remark) === index).join(", ");
}

export function getSignedAccountingEntryAmounts(value: number, positiveSide: "credit" | "debit") {
  const roundedValue = roundAccountingAmount(value);
  const amount = Math.abs(roundedValue);
  const isDebitSide = roundedValue >= 0 ? positiveSide === "debit" : positiveSide === "credit";

  return {
    credit: isDebitSide ? 0 : amount,
    debit: isDebitSide ? amount : 0,
  };
}

export function hasNonZeroAccountingAmount(value: number) {
  return Math.abs(roundAccountingAmount(value)) > 0;
}

export function roundAccountingAmount(value: number) {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.round(value * 100) / 100;
}

export function getExpenseEntryColumnTotal(
  entries: DisbursementLineEntry[],
  columnId: "amount" | "grossAmount" | "atcAmount" | "netAmount" | "vatAmount" | "disburseAmount",
) {
  return entries.reduce((sum, entry) => {
    switch (columnId) {
      case "amount":
        // Entered Amount: the net payable under Gross Up, otherwise the gross amount.
        return sum + Number((entry.taxDetails.atcTreatment === "Gross Up" ? entry.taxDetails.amount : entry.taxDetails.grossAmount) || 0);
      case "grossAmount":
        return sum + Number(entry.taxDetails.grossAmount || 0);
      case "atcAmount":
        return sum + Number(entry.taxDetails.atcAmount || 0);
      case "netAmount":
        return sum + Number(entry.taxDetails.netAmount || 0);
      case "vatAmount":
        return sum + Number(entry.taxDetails.vatAmount || 0);
      case "disburseAmount":
        return sum + Number(entry.taxDetails.amount || 0);
      default:
        return sum;
    }
  }, 0);
}

export function getDisbursementEntryExportCell(
  entry: DisbursementLineEntry,
  columnId: DisbursementEntryColumnId | ExpenseEntryColumnId | string,
) {
  switch (columnId) {
    case "accountCode":
      return entry.accountCode ?? "";
    case "accountName":
    case "disbursementType":
      return entry.accountName ?? "";
    case "amount":
      return formatAmount((entry.taxDetails?.atcTreatment === "Gross Up" ? entry.taxDetails?.amount : entry.taxDetails?.grossAmount) ?? 0);
    case "grossAmount":
      return formatAmount(entry.taxDetails?.grossAmount ?? 0);
    case "netAmount":
      return formatAmount(entry.taxDetails?.netAmount ?? 0);
    case "vatCode":
      return entry.taxDetails?.vatCode ?? entry.vatType ?? "";
    case "vatPercent":
      return `${formatAmount(entry.taxDetails?.vatPercent ?? 0)}%`;
    case "vatAmount":
      return formatAmount(entry.taxDetails?.vatAmount ?? 0);
    case "atcCode":
      return entry.atcCode ?? entry.taxDetails?.atcCode ?? "";
    case "atcPercent":
      return `${formatAmount(entry.taxDetails?.atcPercent ?? 0)}%`;
    case "atcAmount":
      return formatAmount(entry.taxDetails?.atcAmount ?? 0);
    case "disburseAmount":
      return formatAmount(entry.taxDetails?.amount ?? 0);
    case "checkNo":
      return entry.checkNo ?? "";
    case "checkStatus":
      return entry.checkStatus ?? "";
    case "checkDate":
      return entry.checkDate ?? "";
    case "particulars":
      return entry.particulars ?? entry.remarks ?? "";
    case "partyCode":
      return entry.partyCode ?? "";
    case "partyName":
      return entry.partyName ?? "";
    case "refId":
      return entry.refId ?? "";
    case "responsibilityCenter":
    case "responsibilityCenterCode":
      return entry.responsibilityCenter ?? "";
    case "vatType":
      return entry.vatType ?? "";
    case "debit":
      return String(entry.debit || "");
    case "credit":
      return String(entry.credit || "");
    default:
      return "";
  }
}

export function moveEntryColumn<TColumnId extends string>(currentOrder: TColumnId[], fromColumnId: TColumnId, toColumnId: TColumnId) {
  const fromIndex = currentOrder.indexOf(fromColumnId);
  const toIndex = currentOrder.indexOf(toColumnId);

  if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) {
    return currentOrder;
  }

  const nextOrder = [...currentOrder];
  const [movedColumn] = nextOrder.splice(fromIndex, 1);

  nextOrder.splice(toIndex, 0, movedColumn);
  return nextOrder;
}

export function updateVisibleEntryColumns<TColumnId extends string>(
  currentVisibleIds: TColumnId[],
  columnOrder: TColumnId[],
  columnId: TColumnId,
  isVisible: boolean,
) {
  if (isVisible) {
    const nextVisibleIds = new Set([...currentVisibleIds, columnId]);

    return columnOrder.filter((currentColumnId) => nextVisibleIds.has(currentColumnId));
  }

  if (currentVisibleIds.length <= 1) {
    return currentVisibleIds;
  }

  return currentVisibleIds.filter((currentColumnId) => currentColumnId !== columnId);
}

export function shouldClearEntry(entry: DisbursementLineEntry, action: Exclude<ModuleDataEntryClearAction, "all">) {
  if (action === "with-data") {
    return disbursementEntryHasData(entry);
  }

  if (action === "incomplete") {
    return disbursementEntryHasData(entry) && !disbursementEntryIsComplete(entry);
  }

  return !disbursementEntryHasData(entry);
}

export function disbursementEntryHasData(entry: DisbursementLineEntry) {
  return (
    entry.accountCode.trim() !== "" ||
    entry.accountName.trim() !== "" ||
    (entry.checkDate ?? "").trim() !== "" ||
    (entry.checkNo ?? "").trim() !== "" ||
    (entry.checkStatus ?? "").trim() !== "" ||
    (entry.partyCode ?? "").trim() !== "" ||
    (entry.partyName ?? "").trim() !== "" ||
    (entry.responsibilityCenter ?? "").trim() !== "" ||
    (entry.refId ?? "").trim() !== "" ||
    (entry.vatType ?? "").trim() !== "" ||
    (entry.atcCode ?? "").trim() !== "" ||
    (entry.particulars ?? entry.remarks ?? "").trim() !== "" ||
    parseMoneyNumberInput(entry.debit) > 0 ||
    parseMoneyNumberInput(entry.credit) > 0 ||
    entry.taxRate !== "0%"
  );
}

export function disbursementEntryIsComplete(entry: DisbursementLineEntry) {
  return (
    entry.accountCode.trim() !== "" &&
    entry.accountName.trim() !== "" &&
    (parseMoneyNumberInput(entry.debit) > 0 || parseMoneyNumberInput(entry.credit) > 0) &&
    !(parseMoneyNumberInput(entry.debit) > 0 && parseMoneyNumberInput(entry.credit) > 0)
  );
}

export function estimateDisbursementEntryTextWidth(value: string, padding: number) {
  return Math.min(600, Math.max(50, value.trim().length * 7.5 + padding));
}

export function calculateDisbursementEntryColumnFitWidth({
  columnId,
  columnLabels,
  entries,
}: {
  columnId: DisbursementEntryColumnId;
  columnLabels: Record<DisbursementEntryColumnId, string>;
  entries: DisbursementLineEntry[];
}) {
  return calculateFitColumnWidth(
    columnLabels[columnId],
    entries,
    columnId,
    (entry, id) => getDisbursementEntryExportCell(entry, id as DisbursementEntryColumnId),
  );
}
