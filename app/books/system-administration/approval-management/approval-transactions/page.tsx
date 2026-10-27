import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ApprovalTransactions } from "@gr8books/frontend/products/books/ui/approval-management/approval-transactions/ApprovalTransactions";

const PageTitle = "Approval Transactions";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function ApprovalTransactionsPage() {
  return <ApprovalTransactions />;
}
