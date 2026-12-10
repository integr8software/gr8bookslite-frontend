import { OrvalApiClient } from "@gr8books/frontend/shared/services/api/OrvalApiClient";
import {
  approvalManagementControllerApproveTransactionV1,
  approvalManagementControllerDisapproveTransactionV1,
} from "@gr8books/frontend/shared/generated/api/approval-management/approval-management";
import type {
  ApprovalManagementControllerApproveTransactionV1MutationBody,
  ApprovalManagementControllerDisapproveTransactionV1MutationBody,
} from "@gr8books/frontend/shared/generated/api/approval-management/approval-management";
import type {
  ApprovalManagementModuleOption,
  ApprovalManagementRecord,
  ApprovalRoutingRuleRecord,
  ApprovalStageRecord,
} from "@gr8books/frontend/products/books/types/approval-management/ApprovalManagementTypes";
import type { ApprovalTransactionApiRecord } from "@gr8books/frontend/products/books/types/approval-management/ApprovalTransactionTypes";
import type { CashAdvanceRowApproval } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";
import type { ApprovalSubmissionPreview } from "@gr8books/frontend/products/books/types/approval-management/ApprovalSubmissionTypes";

type ApprovalManagementModulesResponse = {
  modules: Array<ApprovalManagementModuleOption & { id: number }>;
};

type ApprovalWorkflowApiRecord = Omit<ApprovalManagementRecord, "routingRules" | "stages"> & {
  routingRules: Array<Omit<ApprovalRoutingRuleRecord, "stageIds"> & { stageIds: string[] }>;
  stages: Array<Omit<ApprovalStageRecord, "approverIds"> & { approverIds: number[] }>;
};

type ApprovalWorkflowsResponse = {
  workflows: ApprovalWorkflowApiRecord[];
};

type UpsertApprovalWorkflowResponse = {
  message: string;
  workflow: ApprovalWorkflowApiRecord;
};

type ApprovalTransactionsResponse = {
  transactions: ApprovalTransactionApiRecord[];
  historyTransactions?: ApprovalTransactionApiRecord[];
  canMonitorAll?: boolean;
};

export type ApprovalTransactionHistoryEvent = {
  action: string;
  label: string;
  actor: string;
  createdAt: string;
  remarks: string;
};

export type ApprovalTransactionAuditEvent = {
  id: string;
  action: string;
  label: string;
  actorName: string;
  description: string;
  createdAt: string;
};

export type ApprovalTransactionAuditTrail = {
  events: ApprovalTransactionAuditEvent[];
  total: number;
};

export type ApprovalOutcomeNotificationRecord = {
  id: string;
  title: string;
  body: string;
  moduleScope: string;
  referenceId: string;
  isRead: boolean;
  createdAt: string;
};

type UpsertApprovalWorkflowPayload = {
  description: string;
  moduleCode: string;
  moduleName: string;
  routingRules: Array<{
    amountOperator: string;
    amountValue: string;
    basis: string;
    name: string;
    sequence: number;
    stageSequences: number[];
  }>;
  stages: Array<{
    approverIds: number[];
    name: string;
    requirement: string;
    sequence: number;
    sourceApproverSetupId?: string;
  }>;
  status: string;
};

export async function GetApprovalManagementModules() {
  const response = await OrvalApiClient<ApprovalManagementModulesResponse>({
    method: "GET",
    url: "/api/v1/system-administration/approval-management/modules",
  });

  return response.modules.map((module) => ({
    code: module.code,
    name: module.name,
  }));
}

export async function GetApprovalManagementWorkflows() {
  const response = await OrvalApiClient<ApprovalWorkflowsResponse>({
    method: "GET",
    url: "/api/v1/system-administration/approval-management/workflows",
  });

  return response.workflows.map(mapApprovalWorkflowApiRecord);
}

export async function UpsertApprovalManagementWorkflow(workflow: ApprovalManagementRecord) {
  const response = await OrvalApiClient<UpsertApprovalWorkflowResponse>({
    data: createUpsertApprovalWorkflowPayload(workflow),
    method: "PUT",
    url: `/api/v1/system-administration/approval-management/workflows/${encodeURIComponent(workflow.moduleCode)}`,
  });

  return mapApprovalWorkflowApiRecord(response.workflow);
}

export async function InactivateApprovalManagementWorkflow(workflowId: string) {
  const response = await OrvalApiClient<ApprovalWorkflowApiRecord>({
    method: "PATCH",
    url: `/api/v1/system-administration/approval-management/workflows/${encodeURIComponent(workflowId)}/inactivate`,
  });

  return mapApprovalWorkflowApiRecord(response);
}

export async function GetApprovalTransactionInbox() {
  const response = await OrvalApiClient<ApprovalTransactionsResponse>({
    method: "GET",
    url: "/api/v1/system-administration/approval-management/transactions/inbox",
  });

  return {
    canMonitorAll: response.canMonitorAll ?? false,
    historyTransactions: response.historyTransactions ?? [],
    transactions: response.transactions,
  };
}

export async function GetApprovalTransactions() {
  const response = await OrvalApiClient<ApprovalTransactionsResponse>({
    method: "GET",
    url: "/api/v1/system-administration/approval-management/transactions",
  });
  return response.transactions;
}

export async function GetApprovalOutcomeNotifications() {
  const response = await OrvalApiClient<{ notifications: ApprovalOutcomeNotificationRecord[] }>({
    method: "GET",
    url: "/api/v1/system-administration/approval-management/notifications",
  });
  return response.notifications;
}

export async function MarkApprovalOutcomeNotificationRead(notificationId: string) {
  return OrvalApiClient<{ message: string }>({
    method: "PATCH",
    url: `/api/v1/system-administration/approval-management/notifications/${encodeURIComponent(notificationId)}/read`,
  });
}

export async function MarkAllApprovalOutcomeNotificationsRead() {
  return OrvalApiClient<{ updatedCount: number }>({
    method: "PATCH",
    url: "/api/v1/system-administration/approval-management/notifications/read-all",
  });
}

export async function GetApprovalTransactionHistory({ moduleId, referenceId }: { moduleId: string; referenceId: string }) {
  return OrvalApiClient<ApprovalTransactionHistoryEvent[]>({
    method: "GET",
    url: `/api/v1/system-administration/approval-management/transactions/${encodeURIComponent(moduleId)}/${encodeURIComponent(referenceId)}/history`,
  });
}

export async function GetApprovalTransactionAuditTrail({ moduleId, referenceId }: { moduleId: string; referenceId: string }) {
  return OrvalApiClient<ApprovalTransactionAuditTrail>({
    method: "GET",
    url: `/api/v1/system-administration/approval-management/transactions/${encodeURIComponent(moduleId)}/${encodeURIComponent(referenceId)}/audit-trail`,
  });
}

export async function ApproveApprovalTransaction({
  data,
  transactionId,
}: {
  data: ApprovalManagementControllerApproveTransactionV1MutationBody & { cashAdvanceRows?: CashAdvanceRowApproval[] };
  transactionId: string;
}) {
  return approvalManagementControllerApproveTransactionV1(encodeURIComponent(transactionId), data) as Promise<ApprovalTransactionApiRecord>;
}

export async function DisapproveApprovalTransaction({
  data,
  transactionId,
}: {
  data: ApprovalManagementControllerDisapproveTransactionV1MutationBody;
  transactionId: string;
}) {
  return approvalManagementControllerDisapproveTransactionV1(encodeURIComponent(transactionId), data) as Promise<ApprovalTransactionApiRecord>;
}

export async function ReturnApprovalTransactionForRevision({
  data,
  transactionId,
}: {
  data: ApprovalManagementControllerApproveTransactionV1MutationBody;
  transactionId: string;
}) {
  return OrvalApiClient<ApprovalTransactionApiRecord>({
    method: "POST",
    url: `/api/v1/system-administration/approval-management/transactions/${encodeURIComponent(transactionId)}/return-for-revision`,
    data,
  });
}

function mapApprovalWorkflowApiRecord(workflow: ApprovalWorkflowApiRecord): ApprovalManagementRecord {
  return {
    ...workflow,
    routingRules: workflow.routingRules.map((rule) => ({
      ...rule,
      stageIds: rule.stageIds.map(String),
    })),
    stages: workflow.stages.map((stage) => ({
      ...stage,
      approverIds: stage.approverIds.map(String),
    })),
  };
}

function createUpsertApprovalWorkflowPayload(workflow: ApprovalManagementRecord): UpsertApprovalWorkflowPayload {
  const stageSequenceById = new Map(workflow.stages.map((stage) => [stage.id, stage.sequence]));

  return {
    description: workflow.description,
    moduleCode: workflow.moduleCode,
    moduleName: workflow.moduleName,
    routingRules: workflow.routingRules.map((rule) => ({
      amountOperator: rule.amountOperator,
      amountValue: rule.amountValue,
      basis: rule.basis,
      name: rule.name,
      sequence: rule.sequence,
      stageSequences: rule.stageIds
        .map((stageId) => stageSequenceById.get(stageId))
        .filter((sequence): sequence is number => Boolean(sequence)),
    })),
    stages: workflow.stages.map((stage) => ({
      approverIds: stage.approverIds.map((approverId) => Number(approverId)).filter(Number.isInteger),
      name: stage.name,
      requirement: stage.requirement,
      sequence: stage.sequence,
      sourceApproverSetupId: stage.sourceApproverSetupId ?? getSourceApproverSetupId(stage.id),
    })),
    status: workflow.status,
  };
}

function getSourceApproverSetupId(stageId: string) {
  const sourceId = stageId.startsWith("approval-stage-")
    ? stageId.replace("approval-stage-", "").split("-").slice(0, 5).join("-")
    : stageId;

  return isUuid(sourceId) ? sourceId : undefined;
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export async function GetApprovalSubmissionPreview({ moduleCode, amount, branchUnitId }: { moduleCode: string; amount: number; branchUnitId?: number | null }) {
  const params = new URLSearchParams({ moduleCode, amount: (Math.round(Math.max(0, amount) * 100) / 100).toFixed(2) });
  if (branchUnitId) params.set("branchUnitId", String(branchUnitId));
  return OrvalApiClient<ApprovalSubmissionPreview>({
    method: "GET",
    url: `/api/v1/system-administration/approval-management/submission-preview?${params}`,
  });
}

/**
 * After a save leaves the document For Approval, records the saving user's own approval when they are the
 * current approver. Returns whether an approval was recorded, or the error message when it failed.
 */
export async function ApproveOwnApprovalStep({ moduleCode, referenceId, amount, branchUnitId }: {
  moduleCode: string; referenceId: string; amount: number; branchUnitId?: number | null;
}): Promise<{ approved: boolean; error?: unknown }> {
  try {
    const preview = await GetApprovalSubmissionPreview({ moduleCode, amount, branchUnitId });
    if (!preview.canSelfApprove) return { approved: false };
    await ApproveApprovalTransaction({ transactionId: `${moduleCode}:${referenceId}`, data: {} });
    return { approved: true };
  } catch (error) {
    return { approved: false, error };
  }
}
