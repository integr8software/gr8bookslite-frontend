import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { BankReconciliationListPage } from "@/app/src/products/accounting/ui/cash-receipt/bank-reconciliation/BankReconciliationListPage";

const PageTitle = "Bank Reconciliation";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptBankReconciliationPage() {
  return <BankReconciliationListPage />;
}
