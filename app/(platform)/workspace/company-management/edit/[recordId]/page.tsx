import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { CompanyManagementAction } from "@/app/src/platform/workspace/ui/companies/CompanyManagementAction";

export const metadata: Metadata = {
	title: `Edit Company | ${AppName}`,
	description: `Update workspace company details for ${AppName}.`,
};

export default function EditCompanyPage() {
	return <CompanyManagementAction />;
}
