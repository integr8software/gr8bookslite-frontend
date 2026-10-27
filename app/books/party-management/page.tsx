import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PartyManagementListPage } from "@gr8books/frontend/products/books/ui/party-management/PartyManagementListPage";
import type { Metadata } from "next";

const PageTitle = "Party Management";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenancePartyManagementPage() {
  return <PartyManagementListPage />;
}
