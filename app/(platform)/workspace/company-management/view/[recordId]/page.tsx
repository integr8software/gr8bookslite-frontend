import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { CompanyInformationPage } from "@/app/src/platform/workspace/ui/companies/CompanyInformationPage";

export const metadata: Metadata = {
	title: `View Company | ${AppName}`,
	description: `Review workspace company details for ${AppName}.`,
};

export default function ViewCompanyPage() {
	return <CompanyInformationPage />;
}
