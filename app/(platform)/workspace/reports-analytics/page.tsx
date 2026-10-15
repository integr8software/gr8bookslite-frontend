import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { CustomizeReportPage } from "@/app/src/products/accounting/ui/system-administration/customized-reports/CustomizeReportPage";

export const metadata: Metadata = {
	title: `Customize Report | ${AppName}`,
	description: `Customize report layout designer for ${AppName}.`,
};

export default function ReportsAnalyticsPage() {
	return <CustomizeReportPage />;
}
