import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CompanyInformationPage } from "@gr8books/frontend/platform/ui/workspace/companies/CompanyInformationPage";

export const metadata: Metadata = {
	title: `View Company | ${AppName}`,
	description: `Review workspace company details for ${AppName}.`,
};

export default function ViewCompanyPage() {
	return <CompanyInformationPage />;
}
