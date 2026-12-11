export {
  EmptyAccountFormValues,
} from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsDefaults";
export { accountToFormValues } from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsMappers";
export {
  flattenAccounts,
  getCanDropOnAccount,
  getDropPlacementMode,
  getPointerDropPlacement,
  isSpecificAccount,
  isSpecificAccountLevel,
  isSpecificAccountNumber,
  moveOrReorderAccount,
} from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsTree";

export function getAccountPercentage(count: number, total: number) {
  if (total === 0) {
    return 0;
  }

  return Math.round((count / total) * 100);
}
