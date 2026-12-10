import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PartiesFormPage } from "@gr8books/frontend/products/books/ui/parties/PartiesFormPage";

const PageTitle = "View Party";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenancePartiesViewPage() {
  return <PartiesFormPage />;
}
