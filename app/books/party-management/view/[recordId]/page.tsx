import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PartyManagementFormPage } from "@gr8books/frontend/products/books/ui/party-management/PartyManagementFormPage";

const PageTitle = "View Party Management";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenancePartyManagementViewPage() {
  return <PartyManagementFormPage />;
}
