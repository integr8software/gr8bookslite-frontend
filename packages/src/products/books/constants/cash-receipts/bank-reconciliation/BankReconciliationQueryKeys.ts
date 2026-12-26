const root = ["bank-reconciliation"] as const;

export const BankReconciliationQueryKeys = {
  all: root,
  summaryBookBalance: (companyId: unknown, branchUnitId: number, bankId: string, endingDate: string) => [...root, "summary-book-balance", companyId, branchUnitId, bankId, endingDate] as const,
  summaryPostedDeposits: (companyId: unknown, branchUnitId: number, bankId: string) => [...root, "summary-posted-deposits", companyId, branchUnitId, bankId] as const,
  summaryReleasedChecks: (companyId: unknown, branchUnitId: number, bankId: string, endingDate: string) => [...root, "summary-released-checks", companyId, branchUnitId, bankId, endingDate] as const,
  summarySavedStatements: (companyId: unknown, branchUnitId: number) => [...root, "summary-saved-statements", companyId, branchUnitId] as const,
  summaryStatement: (companyId: unknown, branchUnitId: number, recordId: string) => [...root, "summary-statement", companyId, branchUnitId, recordId] as const,
  checkingDeposits: (companyId: unknown, branchUnitId: number) => [...root, "checking-deposits", companyId, branchUnitId] as const,
  checkingChecks: (companyId: unknown, branchUnitId: number, bankId: string, endingDate: string) => [...root, "checking-checks", companyId, branchUnitId, bankId, endingDate] as const,
  checkingStatements: (companyId: unknown, branchUnitId: number) => [...root, "checking-statements", companyId, branchUnitId] as const,
  checkingStatement: (companyId: unknown, branchUnitId: number, recordId: string) => [...root, "checking-statement", companyId, branchUnitId, recordId] as const,
  bookBalance: (companyId: unknown, branchUnitId: number, bankId: string, endingDate: string) => [...root, "book-balance", companyId, branchUnitId, bankId, endingDate] as const,
  releasedChecks: (companyId: unknown, branchUnitId: number, bankId: string, endingDate: string | undefined) => [...root, "released-checks", companyId, branchUnitId, bankId, endingDate] as const,
  savedStatements: (companyId: unknown, branchUnitId: number) => [...root, "saved-statements", companyId, branchUnitId] as const,
  savedStatement: (companyId: unknown, branchUnitId: unknown, recordId: string) => [...root, "saved-statement", companyId, branchUnitId, recordId] as const,
  postedDeposits: (companyId: unknown, branchUnitId: number) => [...root, "posted-deposits", companyId, branchUnitId] as const,
} as const;
