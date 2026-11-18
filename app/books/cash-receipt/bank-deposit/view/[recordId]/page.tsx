import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { BankDepositFormPage } from "@gr8books/frontend/products/books/ui/cash-receipt/bank-deposit/BankDepositFormPage";

const PageTitle = "View Bank Deposit";
export const metadata: Metadata = { title: `${PageTitle} | ${AppName}`, description: `${PageTitle} page for ${AppName}.` };
export default function ViewCashReceiptBankDepositPage() {
  return <BankDepositFormPage mode="view" />;
}
