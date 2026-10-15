import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { MasterDashboardPage as MasterDashboardModulePage } from "@/app/src/platform/master/ui/dashboard/MasterDashboardPage";

export const metadata: Metadata = {
	title: `Master Dashboard | ${AppName}`,
	description: `Master administration overview for ${AppName}.`,
};

export default function MasterDashboardPage() {
	return <MasterDashboardModulePage />;
}
