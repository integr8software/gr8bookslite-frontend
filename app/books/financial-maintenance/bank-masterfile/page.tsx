import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { BankMasterfileListPage } from "@gr8books/frontend/products/books/ui/financial-maintenance/bank-masterfile/BankMasterfileListPage";

const PageTitle = "Bank Masterfile";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenanceBankMasterfilePage() {
  return <BankMasterfileListPage />;
}
