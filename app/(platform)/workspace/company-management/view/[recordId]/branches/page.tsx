import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { CompanyBranchesPage } from "@/app/src/platform/workspace/ui/companies/CompanyBranchesPage";

export const metadata: Metadata = {
	title: `Company Branches | ${AppName}`,
	description: `Manage workspace company branches for ${AppName}.`,
};

export default function ViewCompanyBranchesPage() {
	return <CompanyBranchesPage />;
}
