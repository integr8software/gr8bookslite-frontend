import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CustomizeReportPage } from "@gr8books/frontend/products/books/ui/system-administration/customized-reports/CustomizeReportPage";

export const metadata: Metadata = {
	title: `Customize Report | ${AppName}`,
	description: `Customize report layout designer for ${AppName}.`,
};

export default function ReportsAnalyticsPage() {
	return <CustomizeReportPage />;
}
