import type {
  BankReconciliationCheckingItem,
  BankReconciliationFormValues,
  BankReconciliationRecord,
  BankReconciliationStatistics,
} from "@gr8books/frontend/products/books/types/cash-receipts/bank-reconciliation/BankReconciliationTypes";

export function formatBankReconciliationAmount(value: number): string {
  if (!Number.isFinite(value)) {
    return "0.00";
  }

  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function createDefaultBankReconciliationFormValues(
  existingRecord?: BankReconciliationRecord | null,
): BankReconciliationFormValues {
  if (existingRecord) {
    return {
      brNo: existingRecord.brNo,
      status: existingRecord.status,
      bankId: existingRecord.bankId,
      bankName: existingRecord.bankName,
      accountCode: existingRecord.accountCode,
      accountTitle: existingRecord.accountTitle,
      currency: existingRecord.currency,
      bookBalance: existingRecord.bookBalance,
      bankBalance: existingRecord.bankBalance,
      endingDate: existingRecord.endingDate,
      outstandingCheck: existingRecord.outstandingCheck,
      depositInTransit: existingRecord.depositInTransit,
      adjustedBookBalance: existingRecord.adjustedBookBalance,
      adjustedBankBalance: existingRecord.adjustedBankBalance,
      variance: existingRecord.variance,
      bankTemplate: existingRecord.bankTemplate,
      statementFileName: existingRecord.statementFileName,
      checkingItems: existingRecord.checkingItems,
      remarks: existingRecord.remarks,
    };
  }

  const today = new Date().toISOString().split("T")[0];

  return {
    brNo: "",
    status: "Open",
    bankId: "",
    bankName: "",
    accountCode: "",
    accountTitle: "",
    currency: "PHP",
    bookBalance: 0,
    bankBalance: 0,
    endingDate: today,
    outstandingCheck: 0,
    depositInTransit: 0,
    adjustedBookBalance: 0,
    adjustedBankBalance: 0,
    variance: 0,
    bankTemplate: "",
    statementFileName: "",
    checkingItems: [],
    remarks: "",
  };
}

export function calculateBankReconciliationTotals(
  bookBalance: number,
  bankBalance: number,
  checkingItems: BankReconciliationCheckingItem[],
) {
  // Outstanding Checks: Uncleared checks (Tab 2)
  const outstandingCheck = checkingItems
    .filter((item) => item.itemType === "check" && !item.isCleared)
    .reduce((sum, item) => sum + item.amount, 0);

  // Deposit in Transit: Uncleared deposits (Tab 1)
  const depositInTransit = checkingItems
    .filter((item) => item.itemType === "deposit" && !item.isCleared)
    .reduce((sum, item) => sum + item.amount, 0);

  // Adjusted Bank Balance = Bank Balance - Outstanding Check + Deposit in Transit
  const adjustedBankBalance = bankBalance - outstandingCheck + depositInTransit;

  // Adjusted Book Balance = Book Balance (can include adjustments if any)
  const adjustedBookBalance = bookBalance;

  // Variance = Adjusted Bank Balance - Adjusted Book Balance
  const variance = adjustedBankBalance - adjustedBookBalance;

  return {
    adjustedBankBalance,
    adjustedBookBalance,
    depositInTransit,
    outstandingCheck,
    variance,
  };
}

export function computeBankReconciliationStatistics(
  records: BankReconciliationRecord[],
): BankReconciliationStatistics {
  return records.reduce(
    (acc, record) => {
      acc.totalReconciliations += 1;
      if (record.status === "Open" || record.status === "Draft") acc.openCount += 1;
      if (record.status === "For Approval") acc.forApprovalCount += 1;
      if (record.status === "Posted") acc.postedCount += 1;
      if (record.status === "Disapproved") acc.disapprovedCount += 1;
      if (record.status === "Cancelled") acc.cancelledCount += 1;
      return acc;
    },
    {
      totalReconciliations: 0,
      openCount: 0,
      forApprovalCount: 0,
      postedCount: 0,
      disapprovedCount: 0,
      cancelledCount: 0,
    },
  );
}
