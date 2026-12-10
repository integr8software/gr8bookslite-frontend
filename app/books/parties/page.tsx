import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PartiesListPage } from "@gr8books/frontend/products/books/ui/parties/PartiesListPage";
import type { Metadata } from "next";

const PageTitle = "Parties";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenancePartiesPage() {
  return <PartiesListPage />;
}
