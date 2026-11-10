import { getNextPurchaseTransactionNumberPreview, getPurchaseTransactionNumberSetup } from "@gr8books/frontend/products/books/services/purchasing/PurchaseTransactionNumbering";
import { GetTransactionNumberSetupBootstrap } from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberSetupApi";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";

export async function fetchTransactionNumberPreview(moduleCode: string, branchUnitId?: number | null): Promise<string> {
  const { setups } = await GetTransactionNumberSetupBootstrap();
  const setup = getPurchaseTransactionNumberSetup(setups, moduleCode, branchUnitId);
  const preview = getNextPurchaseTransactionNumberPreview(setup);

  if (!preview) {
    throw new Error(`No active transaction number setup for ${moduleCode}.`);
  }
  return preview;
}

export async function fetchReceiptTransactionNumberPreview(moduleCode: string, branchUnitId?: number | null): Promise<string> {
  const { branches, setups } = await GetTransactionNumberSetupBootstrap();
  const resolvedBranchId = branchUnitId ?? Number(branches[0]?.id);
  const setup = getPurchaseTransactionNumberSetup(setups, moduleCode, resolvedBranchId);
  if (!setup || !Number.isInteger(resolvedBranchId)) {
    throw new Error(`No active transaction number setup for ${moduleCode}.`);
  }
  const response = await ApiClient.get<{ temporaryId: string }>(
    `/system-administration/transaction-number-sequences/${setup.moduleId}/temporary-preview`,
    { params: { branchUnitId: resolvedBranchId } },
  );
  return response.data.temporaryId;
}
