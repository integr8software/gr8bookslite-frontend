import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { DiscountsListPage } from "@gr8books/frontend/products/books/ui/financial-setup/discounts/DiscountsListPage";

const PageTitle = "Discounts";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenanceFinancialManagementDiscountsPage() {
  return <DiscountsListPage />;
}
