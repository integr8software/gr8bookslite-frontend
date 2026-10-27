export {
  EmptyAccountFormValues,
  EmptyBankDetails,
} from "@gr8books/frontend/products/books/data/financial-maintenance/charts-of-accounts/ChartsOfAccountsDefaults";
export { accountToFormValues } from "@gr8books/frontend/products/books/data/financial-maintenance/charts-of-accounts/ChartsOfAccountsMappers";
export {
  flattenAccounts,
  getCanDropOnAccount,
  getDropPlacementMode,
  getPointerDropPlacement,
  isSpecificAccount,
  isSpecificAccountLevel,
  isSpecificAccountNumber,
  moveOrReorderAccount,
} from "@gr8books/frontend/products/books/data/financial-maintenance/charts-of-accounts/ChartsOfAccountsTree";

export function getAccountPercentage(count: number, total: number) {
  if (total === 0) {
    return 0;
  }

  return Math.round((count / total) * 100);
}
