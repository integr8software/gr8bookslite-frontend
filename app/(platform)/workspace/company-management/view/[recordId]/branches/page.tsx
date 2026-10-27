import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CompanyBranchesPage } from "@gr8books/frontend/platform/ui/workspace/companies/CompanyBranchesPage";

export const metadata: Metadata = {
	title: `Company Branches | ${AppName}`,
	description: `Manage workspace company branches for ${AppName}.`,
};

export default function ViewCompanyBranchesPage() {
	return <CompanyBranchesPage />;
}
