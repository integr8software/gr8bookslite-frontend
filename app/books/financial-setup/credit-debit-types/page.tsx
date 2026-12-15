import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CreditDebitTypesListPage } from "@gr8books/frontend/products/books/ui/financial-setup/credit-debit-types/CreditDebitTypesListPage";

const PageTitle = "Credit & Debit Types";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenanceCreditDebitTypesPage() {
  return <CreditDebitTypesListPage />;
}
