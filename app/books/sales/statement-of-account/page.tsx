import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { StatementOfAccountMain } from "@gr8books/frontend/products/books/ui/sales/statement-of-account/Main";

const PageTitle = "Statement Of Account";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesStatementOfAccountPage() {
  return <StatementOfAccountMain />;
}


