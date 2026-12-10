import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { FundsListPage } from "@gr8books/frontend/products/books/ui/financial-setup/funds/FundsListPage";

export const metadata: Metadata = {
  title: `Funds | ${AppName}`,
  description: `Funds for ${AppName}.`,
};

export default function Page() {
  return <FundsListPage />;
}
