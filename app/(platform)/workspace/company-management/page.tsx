import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { CompanyManagementPage } from "@/app/src/platform/workspace/ui/companies/CompanyManagementPage";

export const metadata: Metadata = {
	title: `Companies | ${AppName}`,
	description: `Manage companies, users, and branches for ${AppName}.`,
};

export default function CompaniesPage() {
	return <CompanyManagementPage />;
}
