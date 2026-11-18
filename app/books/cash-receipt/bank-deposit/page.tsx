import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { BankDepositListPage } from "@gr8books/frontend/products/books/ui/cash-receipt/bank-deposit/BankDepositListPage";

const PageTitle = "Bank Deposit";
export const metadata: Metadata = { title: `${PageTitle} | ${AppName}`, description: `${PageTitle} page for ${AppName}.` };
export default function CashReceiptBankDepositPage() {
  return <BankDepositListPage />;
}
