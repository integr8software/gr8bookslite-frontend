import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { TransactionTypeTitle } from "@gr8books/frontend/products/books/constants/item-management/inventory-transaction-type/TransactionTypeConstants";
import { TransactionTypeListPage } from "@gr8books/frontend/products/books/ui/item-management/inventory-transaction-type/TransactionTypeListPage";

export const metadata: Metadata = {
  title: `${TransactionTypeTitle} | ${AppName}`,
  description: `${TransactionTypeTitle} page for ${AppName}.`,
};

export default function MaintenanceItemManagementInventoryTransactionTypePage() {
  return <TransactionTypeListPage />;
}


