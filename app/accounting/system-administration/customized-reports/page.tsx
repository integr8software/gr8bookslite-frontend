import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { CustomizeReportPage } from "@/app/src/products/accounting/ui/system-administration/customized-reports/CustomizeReportPage";

const PageTitle = "Customized Reports";

export const metadata: Metadata = {
	title: `${PageTitle} | ${AppName}`,
	description: `${PageTitle} page for ${AppName}.`,
};

export default function SystemAdministrationCustomizedReportsPage() {
	return <CustomizeReportPage />;
}
