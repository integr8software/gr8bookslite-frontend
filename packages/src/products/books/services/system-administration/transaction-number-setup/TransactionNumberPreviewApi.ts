import { getPurchaseTransactionNumberSetup } from "@gr8books/frontend/products/books/services/purchasing/PurchaseTransactionNumbering";
import { GetTransactionNumberSetupBootstrap } from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberSetupApi";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";

// The backend owns the next number (shared-scope max across branches, default setup), so never build it here.
export async function fetchTransactionNumberPreview(moduleCode: string, branchUnitId?: number | null): Promise<string> {
  const { branches, setups } = await GetTransactionNumberSetupBootstrap();
  const resolvedBranchId = branchUnitId ?? Number(branches[0]?.id);
  const setup = getPurchaseTransactionNumberSetup(setups, moduleCode, resolvedBranchId);
  if (!setup || !Number.isInteger(resolvedBranchId)) {
    throw new Error(`No active transaction number setup for ${moduleCode}.`);
  }
  // MANUAL numbering: the user types the number, so there is no preview to show.
  if (setup.inputMode === "Manual") return "";
  const response = await ApiClient.get<{ temporaryId: string }>(
    `/system-administration/transaction-number-sequences/${setup.moduleId}/temporary-preview`,
    { params: { branchUnitId: resolvedBranchId } },
  );
  return response.data.temporaryId;
}

