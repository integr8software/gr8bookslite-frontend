import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterPlanAndPackageListPage } from "@gr8books/frontend/platform/ui/master/plan-and-packages/MasterPlanAndPackageListPage";

export const metadata: Metadata = {
	title: `Plan and Packages | ${AppName}`,
	description: `Master plan and package records for ${AppName}.`,
};

export default function Page() {
	return <MasterPlanAndPackageListPage />;
}
