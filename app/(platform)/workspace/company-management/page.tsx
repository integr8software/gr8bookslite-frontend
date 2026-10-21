import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { CompanyManagementPage } from "@gr8books/platform/ui/workspace/companies/CompanyManagementPage";

export const metadata: Metadata = {
	title: `Companies | ${AppName}`,
	description: `Manage companies, users, and branches for ${AppName}.`,
};

export default function CompaniesPage() {
	return <CompanyManagementPage />;
}
