import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { CompanyManagementAction } from "@gr8books/platform/ui/workspace/companies/CompanyManagementAction";

export const metadata: Metadata = {
	title: `Edit Company | ${AppName}`,
	description: `Update workspace company details for ${AppName}.`,
};

export default function EditCompanyPage() {
	return <CompanyManagementAction />;
}
