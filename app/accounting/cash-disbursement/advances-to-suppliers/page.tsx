import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { AdvancesToSuppliersOverviewPage } from "@/app/src/products/accounting/ui/cash-disbursement/advances-to-suppliers/overview/AdvancesToSuppliersOverviewPage";

const PageTitle = "Advances To Suppliers";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementAdvancesToSuppliersPage() {
  return <AdvancesToSuppliersOverviewPage />;
}


