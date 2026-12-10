import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import {
  CashVoucherAccountingPartyFallbackValuePrefix,
  CashVoucherDefaultAccountingColumnIds,
  CashVoucherDefaultDetailColumnIds,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import {
  createBlankCashVoucherLineEntry,
  createTaxDetails,
  syncTaxDetailsAmount,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherData";
import type {
  GeneratedAccountingAccount,
  GeneratedAccountingAccountMap,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherDataEntryTypes";
import type {
  CashVoucherLineEntry,
  CashVoucherBankAccount,
  CashVoucherAccountingColumnId,
  CashVoucherDetailColumnId,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";
import type { ModuleDataEntryClearAction } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";

export function normalizeCashVoucherLineEntryFields(entry: CashVoucherLineEntry): CashVoucherLineEntry {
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

export function syncCashVoucherLineEntryTaxDetails(entry: CashVoucherLineEntry): CashVoucherLineEntry {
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

  return normalizedPartyName ? `${CashVoucherAccountingPartyFallbackValuePrefix}${normalizedPartyName}` : "";
}

export function isCashVoucherEntryColumnId(columnId: string): columnId is (typeof CashVoucherDefaultAccountingColumnIds)[number] {
  return CashVoucherDefaultAccountingColumnIds.includes(columnId as (typeof CashVoucherDefaultAccountingColumnIds)[number]);
}

export function isExpenseEntryColumnId(columnId: string): columnId is CashVoucherDetailColumnId {
  return CashVoucherDefaultDetailColumnIds.includes(columnId as CashVoucherDetailColumnId);
}

export function isPaymentCreditEntry(entry: CashVoucherLineEntry) {
  return (
    entry.id.startsWith("auto-credit-") ||
    entry.id.startsWith("payment-credit-") ||
    entry.id.startsWith("cash-in-hand-")
  );
}

export function isGeneratedVatEntry(entry: CashVoucherLineEntry) {
  return entry.id.startsWith("auto-input-vat-") || entry.accountName.trim().toLowerCase() === "input vat";
}

export function isGeneratedEwtEntry(entry: CashVoucherLineEntry) {
  return entry.id.startsWith("auto-ewt-") || entry.accountName.trim().toLowerCase() === "expanded withholding tax";
}

export function isGeneratedAccountingEntry(entry: CashVoucherLineEntry) {
  return isPaymentCreditEntry(entry) || isGeneratedVatEntry(entry) || isGeneratedEwtEntry(entry) || isSavedCreditOnlyEntry(entry);
}

/** A saved voucher reloads its payment credit line with a database id; a credit-only line is never a disbursement detail. */
function isSavedCreditOnlyEntry(entry: CashVoucherLineEntry) {
  return Number(entry.credit || 0) > 0 && Number(entry.debit || 0) <= 0;
}

export function shouldSyncCashVoucherEntryParty(entry: CashVoucherLineEntry, previousPartyCode: string, previousPartyName: string) {
  const entryPartyCode = (entry.partyCode ?? "").trim();
  const entryPartyName = (entry.partyName ?? "").trim();

  return (!entryPartyCode && !entryPartyName) || entryPartyCode === previousPartyCode || entryPartyName === previousPartyName;
}

export function applyVoucherPartyToEntryUpdates(
  entry: CashVoucherLineEntry | undefined,
  updates: Partial<CashVoucherLineEntry>,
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
  entries: CashVoucherLineEntry[],
  options: {
    bankAccount?: CashVoucherBankAccount | null;
    blankRemarksEntryIds?: string[];
    generatedRemarksOverrides?: Record<string, string>;
    isCashPayment: boolean;
    paymentMethod: string;
    cashAccount?: GeneratedAccountingAccount;
    inputVatAccount?: GeneratedAccountingAccount;
    inputVatAccountsByTaxCode?: GeneratedAccountingAccountMap;
    withholdingTaxAccount?: GeneratedAccountingAccount;
    withholdingTaxAccountsByCode?: GeneratedAccountingAccountMap;
  },
) {
  const blankRemarksEntryIds = new Set(options.blankRemarksEntryIds ?? []);
  const editableExpenseEntries = entries
    .filter((entry) => !isGeneratedAccountingEntry(entry))
    .map((entry) => {
      const normalizedEntry = normalizeCashVoucherLineEntryFields({
        ...entry,
        credit: 0,
      });
      const netEntryAmounts = getSignedAccountingEntryAmounts(normalizedEntry.taxDetails.netAmount, "debit");
      const hasIntentionalBlankRemarks = blankRemarksEntryIds.has(entry.id) && (normalizedEntry.particulars === "" || normalizedEntry.remarks === "");
      const entryText = hasIntentionalBlankRemarks ? "" : normalizedEntry.particulars || normalizedEntry.remarks || normalizedEntry.accountName;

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

  const totalCashVoucherAmount = expenseEntriesWithAmount.reduce((sum, entry) => sum + Number(entry.taxDetails.amount || 0), 0);
  const settlementAccountName = options.isCashPayment
    ? options.cashAccount?.accountName || options.paymentMethod.trim() || "Cash"
    : options.bankAccount?.accountTitle || options.paymentMethod.trim() || "Payment";
  const generatedRemarks = createGeneratedAccountingRemarks(
    expenseEntriesWithAmount,
    settlementAccountName,
    blankRemarksEntryIds,
  );
  const generatedEntries: CashVoucherLineEntry[] = expenseEntriesWithAmount.flatMap((expenseEntry) => {
    const rowRemarks = createGeneratedAccountingRemarks([expenseEntry], settlementAccountName, blankRemarksEntryIds);
    const commonFields = {
      partyCode: expenseEntry.partyCode ?? "",
      partyName: expenseEntry.partyName ?? "",
      refId: expenseEntry.refId ?? "",
      responsibilityCenter: expenseEntry.responsibilityCenter ?? "",
    };
    const rowEntries: CashVoucherLineEntry[] = [];
    const vatAmount = Number(expenseEntry.taxDetails.vatAmount || 0);

    if (hasNonZeroAccountingAmount(vatAmount)) {
      const vatEntryAmounts = getSignedAccountingEntryAmounts(vatAmount, "debit");
      const vatCode = expenseEntry.taxDetails.vatCode || expenseEntry.vatType || "";
      const inputVatAccount = findGeneratedAccountingAccount(options.inputVatAccountsByTaxCode, vatCode) ?? options.inputVatAccount;
      const vatText = options.generatedRemarksOverrides?.["auto-input-vat-current"] ?? rowRemarks.inputVat;

      rowEntries.push({
        ...createBlankCashVoucherLineEntry(),
        ...commonFields,
        accountCode: inputVatAccount?.accountCode ?? "",
        accountName: inputVatAccount?.accountName ?? "",
        debit: vatEntryAmounts.debit,
        credit: vatEntryAmounts.credit,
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
      const ewtEntryAmounts = getSignedAccountingEntryAmounts(atcAmount, "credit");
      const atcCode = expenseEntry.taxDetails.atcCode ?? "";
      const withholdingTaxAccount =
        findGeneratedAccountingAccount(options.withholdingTaxAccountsByCode, atcCode) ?? options.withholdingTaxAccount;
      const ewtText = options.generatedRemarksOverrides?.["auto-ewt-current"] ?? rowRemarks.ewt;

      rowEntries.push({
        ...createBlankCashVoucherLineEntry(),
        ...commonFields,
        accountCode: withholdingTaxAccount?.accountCode ?? "",
        accountName: withholdingTaxAccount?.accountName ?? "",
        atcCode,
        atcId: expenseEntry.atcId,
        debit: ewtEntryAmounts.debit,
        credit: ewtEntryAmounts.credit,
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

  if (hasNonZeroAccountingAmount(totalCashVoucherAmount) && (options.isCashPayment || options.bankAccount)) {
    const creditAccount = options.isCashPayment
      ? {
          accountCode: options.cashAccount?.accountCode ?? "",
          accountName: options.cashAccount?.accountName ?? "",
        }
      : {
          accountCode: options.bankAccount?.accountCode ?? "",
          accountName: options.bankAccount?.accountTitle ?? "",
        };
    const paymentEntryAmounts = getSignedAccountingEntryAmounts(totalCashVoucherAmount, "credit");
    const settlementText = options.generatedRemarksOverrides?.["auto-credit-current"] ?? generatedRemarks.settlement;

    generatedEntries.push({
      ...createBlankCashVoucherLineEntry(),
      partyCode: expenseEntriesWithAmount[0]?.partyCode ?? "",
      partyName: expenseEntriesWithAmount[0]?.partyName ?? "",
      refId: expenseEntriesWithAmount[0]?.refId ?? "",
      responsibilityCenter: expenseEntriesWithAmount[0]?.responsibilityCenter ?? "",
      accountCode: creditAccount.accountCode,
      accountName: creditAccount.accountName,
      debit: paymentEntryAmounts.debit,
      credit: paymentEntryAmounts.credit,
      id: "auto-credit-current",
      particulars: settlementText,
      remarks: settlementText,
      taxDetails: {
        ...createTaxDetails(totalCashVoucherAmount, "0%"),
      },
      taxRate: "0%",
      vatType: "",
      status: "Balanced",
    });
  }

  const orderedEntries: CashVoucherLineEntry[] = [];
  const groupedGeneratedEntryIds = new Set<string>();

  editableExpenseEntries.forEach((expenseEntry) => {
    orderedEntries.push(expenseEntry);

    const generatedVatEntry = generatedEntries.find((entry) => entry.id === `auto-input-vat-${expenseEntry.id}`);
    if (generatedVatEntry) {
      orderedEntries.push(generatedVatEntry);
      groupedGeneratedEntryIds.add(generatedVatEntry.id);
    }
  });

  const orderedEwtEntries = generatedEntries.filter((entry) => isGeneratedEwtEntry(entry));
  orderedEwtEntries.forEach((entry) => groupedGeneratedEntryIds.add(entry.id));

  return [
    ...orderedEntries,
    ...orderedEwtEntries,
    ...generatedEntries.filter((entry) => !groupedGeneratedEntryIds.has(entry.id)),
  ];
}

function findGeneratedAccountingAccount(
  accountByKey: GeneratedAccountingAccountMap | undefined,
  key: string | undefined,
): GeneratedAccountingAccount | undefined {
  const normalizedKey = key?.trim();
  return normalizedKey ? accountByKey?.[normalizedKey] : undefined;
}

function createGeneratedAccountingRemarks(
  entries: CashVoucherLineEntry[],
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
  entries: CashVoucherLineEntry[],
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

export function getCashVoucherEntryColumnText(
  entry: CashVoucherLineEntry,
  columnId: CashVoucherAccountingColumnId | CashVoucherDetailColumnId,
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

export function shouldClearEntry(entry: CashVoucherLineEntry, action: Exclude<ModuleDataEntryClearAction, "all">) {
  if (action === "with-data") {
    return disbursementEntryHasData(entry);
  }

  if (action === "incomplete") {
    return disbursementEntryHasData(entry) && !disbursementEntryIsComplete(entry);
  }

  return !disbursementEntryHasData(entry);
}

export function disbursementEntryHasData(entry: CashVoucherLineEntry) {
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

export function disbursementEntryIsComplete(entry: CashVoucherLineEntry) {
  return (
    entry.accountCode.trim() !== "" &&
    entry.accountName.trim() !== "" &&
    (parseMoneyNumberInput(entry.debit) > 0 || parseMoneyNumberInput(entry.credit) > 0) &&
    !(parseMoneyNumberInput(entry.debit) > 0 && parseMoneyNumberInput(entry.credit) > 0)
  );
}
