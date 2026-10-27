import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterDashboardPage as MasterDashboardModulePage } from "@gr8books/frontend/platform/ui/master/dashboard/MasterDashboardPage";

export const metadata: Metadata = {
	title: `Master Dashboard | ${AppName}`,
	description: `Master administration overview for ${AppName}.`,
};

export default function MasterDashboardPage() {
	return <MasterDashboardModulePage />;
}
