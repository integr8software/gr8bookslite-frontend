import type {
  DisbursementAttachment,
  DisbursementLineEntry,
  DisbursementTaxDetails,
  DisbursementTransactionRecord,
  DisbursementVoucherBankAccount,
  DisbursementVoucherDisplayStatus,
  DisbursementVoucherEntryDraft,
  DisbursementVoucherFormValues,
  DisbursementVoucherHistoryEntry,
  DisbursementVoucherPartyDropdownOption,
  DisbursementVoucherPaymentAccount,
  DisbursementVoucherPaymentDetails,
  DisbursementVoucherRecord,
  DisbursementVoucherStatus,
  DisbursementVoucherGeneratedAccount,
  DisbursementVoucherGeneratedAccountOptions,
} from "@gr8books/frontend/products/books/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import type { PaymentTypeRecord } from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import { getPartyDefaultVatTaxId } from "@gr8books/frontend/shared/data/tax/PartyTaxDefaultsData";
import { DisbursementVoucherStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { calculateAtcTreatmentAmounts, findEwtTaxId, getEwtPercentFromCode, getVatPercentFromRate, getVatRateFromCode } from "@gr8books/frontend/shared/data/tax/TaxData";
import { formatCurrency as formatCurrencyValue, roundCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { parseFlexibleDate } from "@gr8books/frontend/shared/utils/date.util";
import { parseTaxPercent } from "@gr8books/frontend/shared/utils/percentage.util";
import { isGeneratedAccountingEntry } from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherAccountingEntryData";
import { isPaymentVoucherCopiedApvEntry } from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherCopyFromData";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export function createVoucherPaymentTypeOptions({
  currentPaymentType,
  paymentTypeRecords,
}: {
  currentPaymentType?: string;
  paymentTypeRecords: PaymentTypeRecord[];
}): AppAdvancedDropdownOption[] {
  const options: AppAdvancedDropdownOption[] = paymentTypeRecords
    .filter((record) => record.status === "Active" &&
      (record.type === "Bank Transfer" || record.type === "Check" || record.type === "Debit Memo"))
    .map((record) => ({
      label: record.type,
      name: record.paymentType,
      value: record.paymentType,
    }));

  const trimmedCurrent = (currentPaymentType ?? "").trim();
  if (trimmedCurrent && !options.some((opt) =>
    opt.value.toLowerCase() === trimmedCurrent.toLowerCase() ||
    opt.name.toLowerCase() === trimmedCurrent.toLowerCase())) {
    options.unshift({ label: trimmedCurrent, name: trimmedCurrent, value: trimmedCurrent });
  }

  return options;
}

export function createDisbursementVoucherPaymentTypeRecords(paymentTypes: PaymentTypeRecord[]) {
  return paymentTypes;
}

export const DisbursementVoucherInitialEntryDraft: DisbursementVoucherEntryDraft = {
  accountCode: "",
  accountName: "",
  atcCode: "",
  remarks: "",
  partyCode: "",
  partyName: "",
  refId: "",
  responsibilityCenter: "",
  debit: "",
  credit: "",
  taxRate: "0%",
  taxDetails: createTaxDetails(0, "0%"),
  vatType: "",
};

export function createBlankDisbursementLineEntry(overrides: Partial<DisbursementLineEntry> = {}): DisbursementLineEntry {
  const refId = overrides.refId ?? "";
  const responsibilityCenter = overrides.responsibilityCenter ?? "";
  const particulars = overrides.particulars ?? overrides.remarks ?? "";

  return {
    accountCode: "",
    accountName: "",
    disbursementType: overrides.disbursementType ?? "",
    checkDate: "",
    checkNo: "",
    checkStatus: "",
    credit: 0,
    debit: 0,
    atcCode: "",
    id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    particulars,
    partyCode: "",
    partyName: "",
    refId,
    remarks: particulars,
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

export function ensureDisbursementLineEntries(entries: DisbursementLineEntry[]) {
  return entries.length > 0 ? entries : [createBlankDisbursementLineEntry()];
}

export function getDisbursementVoucherSourceGrossTotal(entries: DisbursementLineEntry[]) {
  return entries
    .filter((entry) => !isGeneratedAccountingEntry(entry))
    .reduce((sum, entry) => sum + Number(entry.taxDetails?.grossAmount || entry.debit || 0), 0);
}

export function sanitizeDisbursementVoucherRecord(voucher: DisbursementVoucherRecord): DisbursementVoucherRecord {
  const createdAt = voucher.createdAt ?? voucher.history?.[0]?.createdAt ?? "";
  const updatedAt = voucher.updatedAt ?? voucher.history?.[voucher.history.length - 1]?.createdAt ?? createdAt;
  const lineEntries = normalizeGeneratedDisbursementRemarks(voucher.lineEntries ?? []);
  const sourceEntries = lineEntries.filter((entry) => !isGeneratedAccountingEntry(entry));
  const computedDisburseAmount = sourceEntries.reduce((sum, entry) => sum + Number(entry.taxDetails?.amount || entry.debit || 0), 0);
  const disburseAmount = voucher.disburseAmount ?? (computedDisburseAmount > 0 ? computedDisburseAmount : voucher.amount);

  return {
    ...voucher,
    attachments: voucher.attachments ?? [],
    createdAt,
    createdBy: voucher.createdBy ?? voucher.preparedBy ?? "",
    disburseAmount,
    history:
      voucher.history?.length > 0
        ? voucher.history.map(normalizeDisbursementVoucherHistoryEntry)
        : createInitialDisbursementVoucherHistory(voucher),
    lineEntries,
    paymentDetails: normalizePaymentDetails(voucher.paymentDetails ?? createEmptyPaymentDetails()),
    sourceModule: voucher.sourceModule ?? "",
    cashAdvanceReimbursementId: voucher.cashAdvanceReimbursementId,
    fundId: voucher.fundId,
    fundSourcePurpose: voucher.fundSourcePurpose,
    status: getDisbursementVoucherDisplayStatus(voucher.status),
    updatedAt,
    updatedBy: voucher.updatedBy ?? voucher.preparedBy ?? "",
  };
}

export function createDisbursementVoucherFormValues(
  transaction?: DisbursementTransactionRecord,
  voucher?: DisbursementVoucherRecord,
): DisbursementVoucherFormValues {
  if (voucher) {
    const voucherGrossAmount = getDisbursementVoucherSourceGrossTotal(voucher.lineEntries) || voucher.amount;

    return {
      transactionId: voucher.transactionId,
      voucherNo: voucher.voucherNo,
      voucherDate: voucher.voucherDate,
      paymentMethod: voucher.paymentMethod,
      disbursementType: voucher.disbursementType,
      currency: voucher.currency,
      exchangeRate: String(voucher.exchangeRate ?? "1.00"),
      costCenter: voucher.costCenter,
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
      paymentDetails: normalizePaymentDetails(voucher.paymentDetails),
      preparedBy: voucher.preparedBy,
      status: voucher.status,
      lineEntries: ensureDisbursementLineEntries(voucher.lineEntries),
      attachments: voucher.attachments ?? [],
    };
  }

  return {
    amount: transaction ? createDefaultTransactionTaxDetails(transaction).amount.toFixed(2) : "",
    attachments: [],
    costCenter: transaction?.costCenter ?? "",
    projectCode: transaction?.costCenter ?? "",
    currency: transaction?.currency ?? "PHP",
    disbursementType: transaction?.disbursementType ?? "",
    exchangeRate: "1.00",
    invoiceReferenceNo: "",
    lineEntries: transaction
      ? ensureDisbursementLineEntries(createAutoDisbursementLineEntries(transaction))
      : [createBlankDisbursementLineEntry()],
    partyCode: "",
    partyName: transaction?.payee ?? "",
    paymentDetails: createEmptyPaymentDetails(),
    paymentDueDate: transaction?.paymentDueDate ?? todayDateValue(),
    paymentMethod: transaction?.paymentMethod ?? "",
    preparedBy: "",
    projectName: transaction?.projectName ?? transaction?.department ?? "",
    sourceModule: "",
    remarks: transaction?.purpose ?? "",
    status: DisbursementVoucherStatuses.Open,
    taxDetails: transaction ? createDefaultTransactionTaxDetails(transaction) : createTaxDetails(0, "0%"),
    taxRate: transaction ? getDefaultTaxRate() : "0%",
    transactionId: transaction?.id ?? "",
    voucherDate: todayDateValue(),
    voucherNo: "",
    voucherReferenceNo: "",
  };
}

export function createDisbursementLineEntry(draft: DisbursementVoucherEntryDraft): DisbursementLineEntry {
  const amount = parseMoneyNumberInput(draft.debit) || parseMoneyNumberInput(draft.credit);
  const taxDetails = syncTaxDetailsAmount(
    {
      ...createTaxDetails(amount, draft.taxRate),
      ...draft.taxDetails,
    },
    amount,
    draft.taxRate,
  );

  return {
    accountCode: draft.accountCode.trim(),
    accountName: draft.accountName.trim(),
    atcCode: taxDetails.atcCode,
    id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    particulars: (draft.particulars ?? draft.remarks ?? "").trim(),
    remarks: draft.remarks?.trim() ?? "",
    partyCode: draft.partyCode?.trim() ?? "",
    partyName: draft.partyName?.trim() ?? "",
    refId: taxDetails.refId,
    responsibilityCenter: taxDetails.responsibilityCenter,
    debit: parseMoneyNumberInput(draft.debit),
    credit: parseMoneyNumberInput(draft.credit),
    taxRate: draft.taxRate,
    taxDetails,
    vatType: taxDetails.vatType,
    status: "Balanced",
  };
}

export function createAutoDisbursementLineEntries(
  transaction: DisbursementTransactionRecord,
  bankAccount?: DisbursementVoucherBankAccount | null,
  accountOptions: DisbursementVoucherGeneratedAccountOptions = {},
): DisbursementLineEntry[] {
  const debitAccount = getDebitAccountTemplate(transaction);
  const creditAccount = getCreditAccountTemplate(transaction, bankAccount, accountOptions.cashAccount);
  const taxProfile = getDefaultTaxProfile();
  const taxDetails = createDisbursementTaxDetails({ amount: transaction.amount, ...taxProfile });
  const refId = transaction.transactionNo || transaction.id;
  const generatedRemarks = createAutoDisbursementGeneratedRemarks(transaction.purpose, debitAccount.accountName, transaction.paymentMethod);
  const commonFields = {
    partyCode: "",
    partyName: transaction.payee,
    refId,
    responsibilityCenter: transaction.costCenter,
  };
  const entries: DisbursementLineEntry[] = [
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
      taxDetails: { ...taxDetails, ...commonFields },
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
      taxDetails: { ...createTaxDetails(taxDetails.vatAmount, "0%"), ...commonFields },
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
      taxDetails: { ...createTaxDetails(taxDetails.atcAmount, "0%"), ...commonFields },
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
    taxDetails: { ...createTaxDetails(taxDetails.amount, "0%"), ...commonFields },
    vatType: "",
    status: "Balanced",
  });

  return entries;
}

export function applyBankAccountToPaymentDetails(
  paymentDetails: DisbursementVoucherPaymentDetails,
  bankAccount: DisbursementVoucherBankAccount | null,
): DisbursementVoucherPaymentDetails {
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
    bankAccountName: bankAccount.accountName,
    bankAccountNo: bankAccount.accountNo,
    bankAccountTitle: bankAccount.accountTitle,
    bankBranch: bankAccount.branch,
    bankName: bankAccount.bankName,
  };
}

export function applyBankAccountToDisbursementLineEntries(
  entries: DisbursementLineEntry[],
  bankAccount: DisbursementVoucherBankAccount | null,
  paymentAccount?: DisbursementVoucherPaymentAccount | null,
) {
  if (!bankAccount) {
    return entries;
  }

  return entries.map((entry) =>
    isBankReplaceableCreditEntry(entry)
      ? {
          ...entry,
          accountCode: bankAccount.accountCode,
          accountName: bankAccount.accountTitle,
          remarks: createCreditRemarks(undefined, bankAccount, paymentAccount),
        }
      : entry,
  );
}

export function createTaxDetails(amount: number, taxRate: string): DisbursementTaxDetails {
  const roundedAmount = roundCurrency(amount);
  const sign = roundedAmount < 0 ? -1 : 1;
  const absoluteAmount = Math.abs(roundedAmount);
  const vatPercent = parseTaxPercent(taxRate);
  const taxBaseAmount = vatPercent === 12 ? absoluteAmount / 1.12 : absoluteAmount;
  const vatAmount = roundCurrency(sign * (vatPercent === 12 ? taxBaseAmount * 0.12 : (absoluteAmount * vatPercent) / 100));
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
    atcPercent: 0,
    atcAmount,
    amount: totalPayable,
  };
}

export function syncTaxDetailsAmount(currentTaxDetails: DisbursementTaxDetails | undefined, amount: number, taxRate: string) {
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

export function findPartyTaxCode(taxCodes: AlphanumericTaxCode[], sourceKey: string | undefined, taxType: "EWT" | "VAT") {
  if (!sourceKey) {
    return "";
  }

  const taxCode = taxCodes.find(
    (tax) =>
      tax.sourceKey === sourceKey &&
      (taxType === "VAT" ? tax.taxType === "INPUT VAT" || tax.taxType === "VAT" : tax.taxType === "EWT" || tax.taxType === "CWT"),
  );

  return taxCode ? (taxType === "EWT" ? taxCode.officialAtcCode || taxCode.taxCode : taxCode.taxCode) : "";
}

export function applyPartyTaxDefaults(
  entry: DisbursementLineEntry,
  vatCode: string,
  atcCode: string,
  vatPercent: number,
  atcPercent: number,
): DisbursementLineEntry {
  const taxDetails = syncTaxDetailsAmount(
    {
      ...entry.taxDetails,
      atcCode,
      atcPercent,
      atcTreatment: atcCode ? "Inclusive" : "None",
      vatCode,
      vatPercent,
      vatType: vatCode,
    },
    parseMoneyNumberInput(entry.taxDetails?.grossAmount ?? entry.debit ?? entry.credit),
    "0%",
  );

  return {
    ...entry,
    atcCode,
    partyCode: entry.partyCode,
    partyName: entry.partyName,
    taxDetails,
    vatType: vatCode,
  };
}

export function applyMissingPartyTaxDefaultsToEntries(
  entries: DisbursementLineEntry[],
  partyOptions: DisbursementVoucherPartyDropdownOption[],
  taxCodes: AlphanumericTaxCode[],
) {
  let changed = false;

  const nextEntries = entries.map((entry) => {
    if (isGeneratedAccountingEntry(entry) || isPaymentVoucherCopiedApvEntry(entry)) {
      return entry;
    }

    const partyCode = (entry.partyCode ?? "").trim();
    const partyName = (entry.partyName ?? "").trim();

    if (!partyCode && !partyName) {
      return entry;
    }

    const selectedParty = partyOptions.find(
      (option) => option.value === partyCode || option.label === partyCode || option.name.trim().toLowerCase() === partyName.toLowerCase(),
    );

    if (!selectedParty) {
      return entry;
    }

    const defaultVatCode = selectedParty.vatCode || findPartyTaxCode(taxCodes, selectedParty.defaultPurchaseInputVatTaxSourceKey, "VAT");
    const defaultEwtCode = selectedParty.atcCode || findPartyTaxCode(taxCodes, selectedParty.defaultPurchaseEwtTaxSourceKey, "EWT");
    const currentVatCode = entry.taxDetails?.vatCode || entry.vatType || "";
    const currentEwtCode = entry.taxDetails?.atcCode || entry.atcCode || "";
    const nextVatCode = currentVatCode || defaultVatCode;
    const nextEwtCode = currentEwtCode || defaultEwtCode;
    const nextAtcId = entry.atcId || findEwtTaxId(
      taxCodes,
      nextEwtCode,
      !currentEwtCode || currentEwtCode === defaultEwtCode ? selectedParty.defaultPurchaseEwtTaxSourceKey : undefined,
    ) || undefined;
    const nextAtcTax = taxCodes.find((tax) => tax.id === String(nextAtcId ?? ""));

    if (currentVatCode === nextVatCode && currentEwtCode === nextEwtCode && entry.atcId === nextAtcId) {
      return entry;
    }

    changed = true;

    const currentVatPercent = getHydratedDisbursementVoucherVatPercent({
      ...entry.taxDetails,
      vatType: entry.taxDetails?.vatType || entry.vatType,
    });
    const currentEwtPercent = getHydratedDisbursementVoucherEwtPercent({
      ...entry.taxDetails,
      atcCode: entry.taxDetails?.atcCode || entry.atcCode,
    });
    const nextTaxRate = currentVatCode
      ? `${currentVatPercent}%`
      : nextVatCode
        ? getVatRateFromCode(nextVatCode, taxCodes)
        : entry.taxRate;
    const nextVatPercent = currentVatCode ? currentVatPercent : nextVatCode ? getVatPercentFromRate(nextTaxRate) : 0;
    const nextEwtPercent = currentEwtCode
      ? currentEwtPercent
      : nextAtcTax
        ? parseTaxPercent(nextAtcTax.taxRate)
        : nextEwtCode
          ? getEwtPercentFromCode(nextEwtCode, taxCodes)
          : 0;

    return {
      ...applyPartyTaxDefaults(
        {
          ...entry,
          partyCode: partyCode || selectedParty.label,
          partyName: partyName || selectedParty.name,
        },
        nextVatCode,
        nextEwtCode,
        nextVatPercent,
        nextEwtPercent,
      ),
      atcId: nextAtcId || undefined,
      taxRate: nextTaxRate,
      vatTypeId: entry.vatTypeId ?? getPartyDefaultVatTaxId(selectedParty, taxCodes),
    };
  });

  return { changed, entries: nextEntries };
}

export function getHydratedDisbursementVoucherGrossAmount(detail: Record<string, unknown>) {
  const storedGrossAmount = getDisbursementVoucherDetailNumber(detail, "grossAmount");
  const debitAmount = getDisbursementVoucherDetailNumber(detail, "debit");
  const vatPercent = getHydratedDisbursementVoucherVatPercent(detail);

  if (storedGrossAmount > 0 && debitAmount > 0 && vatPercent > 0 && Math.abs(storedGrossAmount - debitAmount) <= 0.01) {
    const netRatio = 1 - vatPercent / 100;

    if (netRatio > 0) {
      return roundHydratedDisbursementVoucherAmount(debitAmount / netRatio);
    }
  }

  return storedGrossAmount || debitAmount;
}

export function getDisbursementVoucherDisplayAmount(voucher: DisbursementVoucherRecord | undefined, fallbackAmount = 0) {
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

export function getHydratedDisbursementVoucherVatPercent(detail: Record<string, unknown>) {
  const storedVatPercent = getDisbursementVoucherDetailNumber(detail, "vatPercent");
  if (storedVatPercent > 0) return storedVatPercent;

  const vatType = getDisbursementVoucherDetailString(detail, "vatType");
  const percentMatch = vatType.match(/\((\d+(?:\.\d+)?)%\)/);
  const parsedVatPercent = percentMatch ? Number(percentMatch[1]) : 0;

  return Number.isFinite(parsedVatPercent) ? parsedVatPercent : 0;
}

export function getHydratedDisbursementVoucherEwtPercent(detail: Record<string, unknown>) {
  const storedEwtPercent = getDisbursementVoucherDetailNumber(detail, "atcPercent");
  if (storedEwtPercent > 0) return storedEwtPercent;

  const atcCode = getDisbursementVoucherDetailString(detail, "atcCode");
  const percentMatch = atcCode.match(/\((\d+(?:\.\d+)?)%\)/);
  const parsedEwtPercent = percentMatch ? Number(percentMatch[1]) : 0;

  return Number.isFinite(parsedEwtPercent) ? parsedEwtPercent : 0;
}

export function getDisbursementVoucherDetailNumber(detail: Record<string, unknown>, key: string) {
  const taxDetails = detail.taxDetails as Record<string, unknown> | undefined;
  const value = detail[key] ?? taxDetails?.[key];
  const amount = Number(value || 0);

  return Number.isFinite(amount) ? amount : 0;
}

export function getDisbursementVoucherDetailString(detail: Record<string, unknown>, key: string) {
  const taxDetails = detail.taxDetails as Record<string, unknown> | undefined;
  const value = detail[key] ?? taxDetails?.[key];

  return typeof value === "string" ? value : "";
}

export function roundHydratedDisbursementVoucherAmount(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatTaxRateSummary(taxDetails: DisbursementTaxDetails) {
  const vatLabel = taxDetails.vatPercent > 0 ? `VAT ${taxDetails.vatPercent}%` : "";
  const ewtLabel = taxDetails.atcPercent > 0 ? ` / EWT ${taxDetails.atcPercent}%` : "";

  return `${vatLabel}${ewtLabel}`;
}

export function createAttachmentPlaceholders(): DisbursementAttachment[] {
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

export function getDisbursementVoucherDisplayStatus(status: string): DisbursementVoucherDisplayStatus {
  if (status === DisbursementVoucherStatuses.Draft || status === DisbursementVoucherStatuses.Open) {
    return DisbursementVoucherStatuses.Draft;
  }

  if (status === "Pending Review" || status === "Pending" || status === "Active") {
    return DisbursementVoucherStatuses.ForApproval;
  }

  if (status === "Rejected") {
    return DisbursementVoucherStatuses.Disapproved;
  }

  if (status === "Approved") {
    return DisbursementVoucherStatuses.Posted;
  }

  if (
    status === DisbursementVoucherStatuses.Draft ||
    status === DisbursementVoucherStatuses.ForApproval ||
    status === DisbursementVoucherStatuses.Posted ||
    status === DisbursementVoucherStatuses.Disapproved ||
    status === DisbursementVoucherStatuses.Cancelled
  ) {
    return status;
  }

  return DisbursementVoucherStatuses.Draft;
}

function createEmptyPaymentDetails(): DisbursementVoucherPaymentDetails {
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

function normalizePaymentDetails(paymentDetails: DisbursementVoucherPaymentDetails): DisbursementVoucherPaymentDetails {
  return {
    ...createEmptyPaymentDetails(),
    ...paymentDetails,
  };
}

function normalizeGeneratedDisbursementRemarks(entries: DisbursementLineEntry[]) {
  const sourceEntry = entries.find((entry) => !isGeneratedDisbursementLineEntry(entry));
  const sourceRemarks = (sourceEntry?.particulars || sourceEntry?.remarks || "").trim();
  const sourceCreatedRemarks = sourceEntry?.accountName.trim() ?? "";
  const hasUserRemarks = sourceRemarks !== "" && sourceRemarks !== sourceCreatedRemarks;

  if (!hasUserRemarks) {
    return entries;
  }

  return entries.map((entry) => {
    const entryRemarks = entry.particulars || entry.remarks || "";
    if (!isGeneratedDisbursementLineEntry(entry) || !hasGeneratedDisbursementRemarkPrefix(entryRemarks)) {
      return entry;
    }

    const nextRemarks = stripGeneratedDisbursementRemarkPrefix(entryRemarks, sourceRemarks);
    return {
      ...entry,
      particulars: nextRemarks,
      remarks: nextRemarks,
    };
  });
}

function isGeneratedDisbursementLineEntry(entry: DisbursementLineEntry) {
  const accountName = entry.accountName.trim().toLowerCase();

  return (
    entry.id.startsWith("auto-input-vat-") ||
    entry.id.startsWith("auto-ewt-") ||
    entry.id.startsWith("auto-credit-") ||
    accountName === "input vat" ||
    accountName === "expanded withholding tax" ||
    accountName.startsWith("cash in bank")
  );
}

function hasGeneratedDisbursementRemarkPrefix(remarks: string) {
  const trimmedRemarks = remarks.trim();

  return getGeneratedDisbursementRemarkPrefixPatterns().some((pattern) => pattern.test(trimmedRemarks));
}

function stripGeneratedDisbursementRemarkPrefix(remarks: string, fallbackRemarks: string) {
  const trimmedRemarks = remarks.trim();

  for (const pattern of getGeneratedDisbursementRemarkPrefixPatterns()) {
    if (pattern.test(trimmedRemarks)) {
      return trimmedRemarks.replace(pattern, "").trim() || fallbackRemarks;
    }
  }

  return trimmedRemarks || fallbackRemarks;
}

function getGeneratedDisbursementRemarkPrefixPatterns() {
  return [/^Input VAT\s*-\s*/i, /^EWT\s*-\s*/i, /^Expanded Withholding Tax\s*-\s*/i, /^Settlement via .*?\s*-\s*/i];
}

function createInitialDisbursementVoucherHistory(
  voucher: Pick<DisbursementVoucherRecord, "voucherNo" | "voucherDate" | "status">,
): DisbursementVoucherHistoryEntry[] {
  const createdStatus =
    voucher.status === DisbursementVoucherStatuses.Draft ? DisbursementVoucherStatuses.Draft : DisbursementVoucherStatuses.ForApproval;
  const createdAt = createDisbursementVoucherHistoryDate(voucher.voucherDate, 8);
  const history: DisbursementVoucherHistoryEntry[] = [
    {
      id: `dv-history-${voucher.voucherNo}-created`,
      action: "Created",
      actor: "System",
      createdAt,
      description: `Disbursement voucher ${voucher.voucherNo} was created.`,
      status: createdStatus,
    },
  ];

  if (voucher.status !== createdStatus) {
    history.push(
      createDisbursementVoucherStatusHistoryEntry(
        voucher.status,
        voucher.voucherNo,
        createDisbursementVoucherHistoryDate(voucher.voucherDate, 9),
      ),
    );
  }

  return history;
}

function normalizeDisbursementVoucherHistoryEntry(entry: DisbursementVoucherHistoryEntry): DisbursementVoucherHistoryEntry {
  const status = getDisbursementVoucherDisplayStatus(entry.status);

  return {
    id: entry.id || `dv-history-${Date.now()}`,
    action: entry.action || getDisbursementVoucherHistoryAction(status),
    actor: entry.actor || "System",
    createdAt: entry.createdAt || new Date().toISOString(),
    description: entry.description || getDisbursementVoucherHistoryDescription(status, "this disbursement voucher"),
    status,
  };
}

function createDisbursementVoucherStatusHistoryEntry(
  status: DisbursementVoucherStatus,
  voucherNo: string,
  createdAt = new Date().toISOString(),
): DisbursementVoucherHistoryEntry {
  return {
    id: `dv-history-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    action: getDisbursementVoucherHistoryAction(status),
    actor: "Current User",
    createdAt,
    description: getDisbursementVoucherHistoryDescription(status, voucherNo),
    status,
  };
}

function createDisbursementVoucherHistoryDate(voucherDate: string, hour: number) {
  const date = voucherDate || new Date().toISOString().slice(0, 10);

  return `${date}T${hour.toString().padStart(2, "0")}:00:00.000Z`;
}

function getDisbursementVoucherHistoryAction(status: DisbursementVoucherStatus) {
  if (status === DisbursementVoucherStatuses.Posted) return DisbursementVoucherStatuses.Posted;
  if (status === DisbursementVoucherStatuses.Disapproved) return DisbursementVoucherStatuses.Disapproved;
  if (status === DisbursementVoucherStatuses.Cancelled) return DisbursementVoucherStatuses.Cancelled;
  if (status === DisbursementVoucherStatuses.ForApproval) return DisbursementVoucherStatuses.ForApproval;

  return "Updated";
}

function getDisbursementVoucherHistoryDescription(status: DisbursementVoucherStatus, voucherNo: string) {
  if (status === DisbursementVoucherStatuses.Posted) return `${voucherNo} was posted for disbursement processing.`;
  if (status === DisbursementVoucherStatuses.Disapproved) return `${voucherNo} was disapproved and returned for review.`;
  if (status === DisbursementVoucherStatuses.Cancelled) return `${voucherNo} was cancelled.`;
  if (status === DisbursementVoucherStatuses.Draft) return `${voucherNo} was restored to Draft.`;

  return `${voucherNo} was returned for approval.`;
}

function todayDateValue() {
  return new Date().toISOString().slice(0, 10);
}

function createAutoDisbursementGeneratedRemarks(headerRemarks: string, expenseName: string, paymentMethod: string) {
  const remarks = headerRemarks.trim();

  if (remarks) {
    return {
      ewt: remarks,
      inputVat: remarks,
      settlement: remarks,
    };
  }

  const expenseSummary = expenseName.trim();
  const settlementMethod = paymentMethod.trim() || "payment";

  return {
    ewt: expenseSummary ? `EWT - ${expenseSummary}` : "EWT",
    inputVat: expenseSummary ? `Input VAT - ${expenseSummary}` : "Input VAT",
    settlement: expenseSummary ? `Settlement via ${settlementMethod} - ${expenseSummary}` : `Settlement via ${settlementMethod}`,
  };
}

function isBankReplaceableCreditEntry(entry: DisbursementLineEntry) {
  return (
    entry.id.startsWith("auto-credit-") ||
    entry.accountName === "Cash in Bank" ||
    entry.accountName.startsWith("Cash in Bank - ") ||
    entry.accountName === "Check Disbursement Clearing" ||
    entry.accountName === "Online Payment Clearing"
  );
}

function createCreditRemarks(
  transaction?: DisbursementTransactionRecord,
  bankAccount?: DisbursementVoucherBankAccount | null,
  paymentAccount?: DisbursementVoucherPaymentAccount | null,
) {
  const payee = transaction?.payee ? ` for ${transaction.payee}` : "";
  const paymentType = paymentAccount?.paymentType ?? transaction?.paymentMethod;
  const paymentLabel = paymentType ? ` via ${paymentType}` : "";

  if (bankAccount) {
    return [`Settlement${payee}${paymentLabel}`, bankAccount.bankName, bankAccount.branch].filter(Boolean).join(" - ");
  }

  return `Settlement${payee}${paymentLabel}`;
}

function getDebitAccountTemplate(transaction: DisbursementTransactionRecord) {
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
  transaction: DisbursementTransactionRecord,
  bankAccount?: DisbursementVoucherBankAccount | null,
  cashAccount?: DisbursementVoucherGeneratedAccount | null,
) {
  if (bankAccount) {
    return {
      accountCode: bankAccount.accountCode,
      accountName: bankAccount.accountTitle,
    };
  }

  // No bank account: settle through the cash account when one is supplied (no "Cash" name match).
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

function createDefaultTransactionTaxDetails(transaction: DisbursementTransactionRecord) {
  return createDisbursementTaxDetails({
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

function createDisbursementTaxDetails({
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
}): DisbursementTaxDetails {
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

/**
 * Disbursement Voucher Totals from the detail lines' tax totals.
 * Gross Amount = Net of VAT + VAT; Net Disbursement = Gross Amount - Expanded Withholding Tax.
 */
export function getDisbursementVoucherTotalsSummary(totals: { atcAmount: number; netAmount: number; vatAmount: number }) {
  const netOfVat = roundCurrency(totals.netAmount);
  const vatAmount = roundCurrency(totals.vatAmount);
  const grossAmount = roundCurrency(netOfVat + vatAmount);
  const withholdingAmount = roundCurrency(totals.atcAmount);

  return {
    netOfVat,
    vatAmount,
    grossAmount,
    withholdingAmount,
    netDisbursement: roundCurrency(grossAmount - withholdingAmount),
  };
}
