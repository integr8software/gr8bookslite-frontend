import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { MasterPlanAndPackageListPage } from "@/app/src/platform/master/ui/plan-and-packages/MasterPlanAndPackageListPage";

export const metadata: Metadata = {
	title: `Plan and Packages | ${AppName}`,
	description: `Master plan and package records for ${AppName}.`,
};

export default function Page() {
	return <MasterPlanAndPackageListPage />;
}
