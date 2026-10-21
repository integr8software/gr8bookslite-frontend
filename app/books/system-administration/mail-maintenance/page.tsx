import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { MailMaintenanceMain } from "@gr8books/books/ui/system-administration/mail-maintenance/Main";

const PageTitle = "Mail Maintenance";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationMailMaintenancePage() {
  return <MailMaintenanceMain />;
}


