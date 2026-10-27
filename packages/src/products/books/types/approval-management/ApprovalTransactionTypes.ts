import type { ApprovalTransactionResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export type ApprovalTransactionApiRecord = ApprovalTransactionResponseDto & {
  referenceId?: string;
};

export type ApprovalTransactionApprover = ApprovalTransactionApiRecord["approvers"][number];

export type ApprovalTransactionRow = {
  amount: string;
  approvalPath: string;
  canAct: boolean;
  currentApproverName: string;
  id: string;
  moduleName: string;
  moduleScope: string;
  referenceId?: string;
  referenceNo: string;
  remarks: string;
  requestedAt: string;
  ruleId: string;
  ruleName: string;
  statusLabel: string;
  transaction: ApprovalTransactionApiRecord;
};

export type ApprovalTransactionFilters = {
  approverId: string;
  moduleCode: string;
  query: string;
  ruleId: string;
};
