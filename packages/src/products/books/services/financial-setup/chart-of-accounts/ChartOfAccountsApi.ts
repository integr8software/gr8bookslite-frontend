import {
  chartOfAccountsControllerCreateV1,
  chartOfAccountsControllerFindNextCodeV1,
  chartOfAccountsControllerFindTreeV1,
  chartOfAccountsControllerRemoveV1,
  chartOfAccountsControllerUpdateStatusV1,
  chartOfAccountsControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/chart-of-accounts/chart-of-accounts";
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
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type { ChartAccountImportField } from "@gr8books/frontend/products/books/constants/financial-setup/chart-of-accounts/ChartsOfAccountsImportConstants";

const replacementPath = "/api/v1/financial-setup/chart-of-accounts/import/replacements";

export async function AnalyzeChartImportHeaders(headers: string[]) {
  const response = await ApiClient.post<{ assistance: "ai" | "rules"; mapping: (ChartAccountImportField | null)[] }>(
    "/api/v1/financial-setup/chart-of-accounts/import/analyze", { headers },
  );
  return response.data;
}

export async function ReplaceChartAccounts<TRow>(rows: TRow[]) {
  const response = await ApiClient.post<{ importedCount: number; backupId: string }>(
    "/api/v1/financial-setup/chart-of-accounts/import/replace", { rows }, { timeout: 180000 },
  );
  return response.data;
}

export async function FetchLatestChartReplacement() {
  const response = await ApiClient.get<{ backup: { id: string; createdAt: string } | null }>(`${replacementPath}/latest`);
  return response.data.backup;
}

export async function RestoreChartReplacement(backupId: string) {
  await ApiClient.post(`${replacementPath}/${backupId}/restore`, {}, { timeout: 180000 });
}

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
  accountType?: CreateChartAccountDto["accountType"];
  subGroupName?: string;
}) {
  const response = await chartOfAccountsControllerFindNextCodeV1({
    accountLevel,
    parentAccountId: parentAccountId || undefined,
    accountType: accountType || undefined,
    subGroupName: subGroupName || undefined,
  });

  return response.accountCode;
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

export async function DeleteChartAccount(accountId: string) {
  const response = await chartOfAccountsControllerRemoveV1(accountId);
  return response.message;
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
): UpdateChartAccountDto {
  const payload: UpdateChartAccountDto = {
    accountGroup: values.accountGroup ?? account?.accountGroup ?? "",
    accountNature: values.normalBalance || undefined,
    accountTitle: values.accountTitle,
    accountType: values.accountType || undefined,
    description: values.description || undefined,
    isPostingAccount: values.isPostingAccount,
    reportAlias: values.showInReports ? values.reportAlias : "",
    statementSection: values.statementSection,
    showTotal: values.showInReports,
    status: values.status ? MapStatusToApi(values.status) : undefined,
  };

  if (!account || account.accountLevel !== values.accountLevel) {
    payload.accountLevel = values.accountLevel || undefined;
  }

  if (!account || account.parentId !== values.parentId) {
    payload.parentAccountId = values.parentId ?? undefined;
  }

  if (!account || (account.parentId === values.parentId && account.accountNumber !== values.accountNumber)) {
    payload.accountCode = values.accountNumber?.trim() || undefined;
  }

  return payload;
}

function MapChartAccount(account: ChartAccountResponseDto | ChartAccountTreeNodeResponseDto): ChartAccount {
  return {
    accountLevel: account.accountLevel,
    accountGroup: account.accountGroup ?? "",
    accountTitle: account.accountTitle,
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
