import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { BankMasterfileListPage } from "@/app/src/products/accounting/ui/financial-maintenance/bank-masterfile/BankMasterfileListPage";

const PageTitle = "Bank Masterfile";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenanceBankMasterfilePage() {
  return <BankMasterfileListPage />;
}
