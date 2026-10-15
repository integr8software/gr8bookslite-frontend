import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { PartyManagementListPage } from "@/app/src/products/accounting/ui/party-management/PartyManagementListPage";
import type { Metadata } from "next";

const PageTitle = "Party Management";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenancePartyManagementPage() {
  return <PartyManagementListPage />;
}
