import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { BankReconciliationFormPage } from "@/app/src/products/accounting/ui/cash-receipt/bank-reconciliation/BankReconciliationFormPage";

const PageTitle = "Edit Bank Reconciliation";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptBankReconciliationEditPage() {
  return <BankReconciliationFormPage />;
}
