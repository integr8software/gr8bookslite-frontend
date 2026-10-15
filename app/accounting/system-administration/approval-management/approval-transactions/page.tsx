import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { ApprovalTransactions } from "@/app/src/products/accounting/ui/approval-management/approval-transactions/ApprovalTransactions";

const PageTitle = "Approval Transactions";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function ApprovalTransactionsPage() {
  return <ApprovalTransactions />;
}
