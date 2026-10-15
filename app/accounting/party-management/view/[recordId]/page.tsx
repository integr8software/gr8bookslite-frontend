import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { PartyManagementFormPage } from "@/app/src/products/accounting/ui/party-management/PartyManagementFormPage";

const PageTitle = "View Party Management";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenancePartyManagementViewPage() {
  return <PartyManagementFormPage />;
}
