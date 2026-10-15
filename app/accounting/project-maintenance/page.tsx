import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { ProjectMaintenanceListPage } from "@/app/src/products/accounting/ui/project-maintenance/ProjectMaintenanceListPage";

const PageTitle = "Project Maintenance";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenanceProjectMaintenancePage() {
  return <ProjectMaintenanceListPage />;
}
