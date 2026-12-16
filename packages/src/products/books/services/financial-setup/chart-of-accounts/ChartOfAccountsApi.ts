import {
  chartOfAccountsControllerCreateV1,
  chartOfAccountsControllerFindNextCodeV1,
  chartOfAccountsControllerFindTreeV1,
  chartOfAccountsControllerUpdateStatusV1,
  chartOfAccountsControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/chart-of-accounts/chart-of-accounts";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type {
  ChartAccountResponseDto,
  ChartAccountResponseDtoStatus,
  ChartAccountTreeNodeResponseDto,
  CreateChartAccountDto,
  CreateChartAccountDtoStatus,
  UpdateChartAccountDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type {
  AccountStatus,
  ChartAccount,
  ChartAccountFormValues,
  StatementGroup,
} from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";

type ApiChartAccountLevel = "MAJOR" | "SUB1" | "SUB2" | "SUB3" | "SPECIFIC";

export async function FetchChartAccountsTree() {
  const response = await chartOfAccountsControllerFindTreeV1();

  return response.accounts.map(MapChartAccount);
}

export async function FetchNextChartAccountCode({
  accountLevel,
  parentAccountId,
  accountType,
  subGroupName,
}: {
  accountLevel: ApiChartAccountLevel;
  parentAccountId?: string | null;
  accountType?: string;
  subGroupName?: string;
}) {
  // accountType and subGroupName are not in the generated client yet.
  const params = {
    accountLevel,
    parentAccountId: parentAccountId || undefined,
    accountType: accountType || undefined,
    subGroupName: subGroupName || undefined,
  } as Parameters<typeof chartOfAccountsControllerFindNextCodeV1>[0];
  const response = await chartOfAccountsControllerFindNextCodeV1(params);

  return response.accountCode;
}

/** Soft delete; the backend refuses an account that anything uses. Not in the generated client yet. */
export async function DeleteChartAccount(accountId: string) {
  const { data } = await ApiClient.delete<{ message: string }>(`/financial-setup/chart-of-accounts/${encodeURIComponent(accountId)}`);
  return data.message;
}

export async function SaveChartAccount(
  values: ChartAccountFormValues & { accountGroup?: string | string[] },
  account?: ChartAccount | null,
) {
  const payload = CreateSaveChartAccountPayload(values, account);
  const response = account
    ? await chartOfAccountsControllerUpdateV1(account.id, payload)
    : await chartOfAccountsControllerCreateV1(payload as CreateChartAccountDto);
  const savedAccount = response.account;

  if (values.status && MapStatusToApi(values.status) !== savedAccount.status) {
    await chartOfAccountsControllerUpdateStatusV1(String(savedAccount.id), {
      status: MapStatusToApi(values.status),
    });
  }

  return MapChartAccount(savedAccount);
}

export async function DeactivateChartAccount(accountId: string) {
  return UpdateChartAccountStatus(accountId, "Inactive");
}

export async function UpdateChartAccountStatus(accountId: string, status: AccountStatus) {
  const response = await chartOfAccountsControllerUpdateStatusV1(accountId, {
    status: MapStatusToApi(status),
  });

  return MapChartAccount(response.account);
}

function CreateSaveChartAccountPayload(
  values: ChartAccountFormValues & { accountGroup?: string | string[] },
  account?: ChartAccount | null,
): UpdateChartAccountDto & { accountCode?: string; subGroupName?: string } {
  // accountCode is used when Module Settings sets codes to CUSTOM or allows an override; it and subGroupName are not in the generated client yet.
  const payload: UpdateChartAccountDto & { accountCode?: string; subGroupName?: string } = {
    accountCode: values.accountNumber || undefined,
    accountGroup: values.accountGroup ?? "",
    accountNature: values.normalBalance || undefined,
    accountTitle: values.accountName,
    accountType: values.accountType || undefined,
    description: values.description || undefined,
    isPostingAccount: values.isPostingAccount,
    reportAlias: values.showInReports ? values.reportAlias : "",
    statementSection: values.statementSection,
    showTotal: values.showInReports,
    status: values.status ? MapStatusToApi(values.status) : undefined,
    ...(values.subGroupName ? { subGroupName: values.subGroupName } : {}),
  };

  if (!account || account.accountLevel !== values.accountLevel) {
    payload.accountLevel = values.accountLevel || undefined;
  }

  if (!account || account.parentId !== values.parentId) {
    payload.parentAccountId = values.parentId ?? undefined;
  }

  return payload;
}

function MapChartAccount(account: ChartAccountResponseDto | ChartAccountTreeNodeResponseDto): ChartAccount {
  return {
    accountLevel: account.accountLevel,
    accountGroup: account.accountGroup ?? "",
    accountName: account.accountTitle,
    accountNumber: account.accountCode,
    accountType: account.accountType ?? "ASSET",
    children: "children" in account ? account.children.map(MapChartAccount) : undefined,
    description: account.description ?? "",
    id: String(account.id),
    isPostingAccount: account.isPostingAccount,
    isSystemDefault: Boolean(account.isSystemDefault),
    isUserCreated: Boolean(account.isUserCreated),
    normalBalance: account.accountNature ?? "DEBIT",
    parentId: account.parentAccountId === null ? null : String(account.parentAccountId),
    showInReports: account.showTotal,
    statementGroup: InferStatementGroup(account),
    statementSection: account.statementSection ?? InferStatementGroup(account),
    reportAlias: account.reportAlias ?? "",
    status: MapStatusFromApi(account.status),
    createdBy: account.createdBy,
    createdAt: account.createdAt,
    updatedBy: account.updatedBy ?? "",
    updatedAt: account.updatedAt ?? "",
  };
}

function MapStatusToApi(status: AccountStatus): CreateChartAccountDtoStatus {
  return status === "Inactive" ? "INACTIVE" : "ACTIVE";
}

function MapStatusFromApi(status: ChartAccountResponseDtoStatus): AccountStatus {
  return status === "INACTIVE" ? "Inactive" : "Active";
}

function InferStatementGroup(account: ChartAccountResponseDto | ChartAccountTreeNodeResponseDto): StatementGroup {
  if (account.accountType === "REVENUE" || account.accountType === "EXPENSE") {
    return "Income Statement";
  }

  return "Balance Sheet";
}
