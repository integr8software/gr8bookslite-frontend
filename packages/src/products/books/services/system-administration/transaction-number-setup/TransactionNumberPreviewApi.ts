import { getNextPurchaseTransactionNumberPreview, getPurchaseTransactionNumberSetup } from "@gr8books/frontend/products/books/services/purchasing/PurchaseTransactionNumbering";
import { GetTransactionNumberSetupBootstrap } from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberSetupApi";

export async function fetchTransactionNumberPreview(moduleCode: string, branchUnitId?: number | null): Promise<string> {
  const { setups } = await GetTransactionNumberSetupBootstrap();
  const setup = getPurchaseTransactionNumberSetup(setups, moduleCode, branchUnitId);
  const preview = getNextPurchaseTransactionNumberPreview(setup);

  if (!preview) {
    throw new Error(`No active transaction number setup for ${moduleCode}.`);
  }

  return preview;
}
