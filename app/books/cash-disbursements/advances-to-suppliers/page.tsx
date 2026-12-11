import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { AdvancesToSuppliersOverviewPage } from "@gr8books/frontend/products/books/ui/cash-disbursements/advances-to-suppliers/overview/AdvancesToSuppliersOverviewPage";

const PageTitle = "Advances To Suppliers";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementAdvancesToSuppliersPage() {
  return <AdvancesToSuppliersOverviewPage />;
}


