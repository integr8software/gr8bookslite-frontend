import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CustomizeReportPage } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/CustomizeReportPage";

const PageTitle = "Customized Reports";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationCustomizedReportsPage() {
	return <CustomizeReportPage />;
}
