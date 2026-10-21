import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { BankReconciliationListPage } from "@gr8books/books/ui/cash-receipt/bank-reconciliation/BankReconciliationListPage";

const PageTitle = "Bank Reconciliation";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptBankReconciliationPage() {
  return <BankReconciliationListPage />;
}
