import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { BankReconciliationListPage } from "@gr8books/frontend/products/books/ui/cash-receipts/bank-reconciliation/BankReconciliationListPage";

const PageTitle = "Bank Reconciliation";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptBankReconciliationPage() {
  return <BankReconciliationListPage />;
}
