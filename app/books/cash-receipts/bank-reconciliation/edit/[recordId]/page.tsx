import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { BankReconciliationFormPage } from "@gr8books/frontend/products/books/ui/cash-receipts/bank-reconciliation/BankReconciliationFormPage";

const PageTitle = "Edit Bank Reconciliation";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptBankReconciliationEditPage() {
  return <BankReconciliationFormPage />;
}
