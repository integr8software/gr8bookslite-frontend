import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { LedgerTypesPage } from "@gr8books/payroll/ui/payroll-setup/ledger-types/LedgerTypesPage";

const PageTitle = "Ledger Types";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function LedgerTypesPageRoute() {
  return <LedgerTypesPage />;
}
