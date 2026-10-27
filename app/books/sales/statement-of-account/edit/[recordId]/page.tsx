import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { StatementOfAccountAction } from "@gr8books/frontend/products/books/ui/sales/statement-of-account/Action";

const PageTitle = "Edit Statement Of Account";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SalesStatementOfAccountEditPage() {
  return <StatementOfAccountAction />;
}


