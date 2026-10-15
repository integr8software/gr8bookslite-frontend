import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { TransactionTypeTitle } from "@/app/src/products/accounting/constants/item-management/inventory-transaction-type/TransactionTypeConstants";
import { TransactionTypeListPage } from "@/app/src/products/accounting/ui/item-management/inventory-transaction-type/TransactionTypeListPage";

export const metadata: Metadata = {
  title: `${TransactionTypeTitle} | ${AppName}`,
  description: `${TransactionTypeTitle} page for ${AppName}.`,
};

export default function MaintenanceItemManagementInventoryTransactionTypePage() {
  return <TransactionTypeListPage />;
}


