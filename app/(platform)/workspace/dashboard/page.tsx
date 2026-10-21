import type { Metadata } from "next";
import { WorkspaceOverviewPage } from "@gr8books/platform/ui/workspace/dashboard/WorkspaceOverviewPage";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";

export const metadata: Metadata = {
	title: `Dashboard | ${AppName}`,
	description: `Workspace administration overview mockup for ${AppName}.`,
};

export default function DashboardPage() {
	return <WorkspaceOverviewPage />;
}
