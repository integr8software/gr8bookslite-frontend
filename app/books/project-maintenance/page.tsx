import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { ProjectMaintenanceListPage } from "@gr8books/books/ui/project-maintenance/ProjectMaintenanceListPage";

const PageTitle = "Project Maintenance";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenanceProjectMaintenancePage() {
  return <ProjectMaintenanceListPage />;
}
