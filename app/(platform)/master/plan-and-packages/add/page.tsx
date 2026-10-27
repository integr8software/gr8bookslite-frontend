import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterPlanAndPackageFormPage } from "@gr8books/frontend/platform/ui/master/plan-and-packages/MasterPlanAndPackageFormPage";

export const metadata: Metadata = {
	title: `Add Plan | ${AppName}`,
	description: `Add a master plan and package record for ${AppName}.`,
};

export default function Page() {
	return <MasterPlanAndPackageFormPage mode="add" />;
}
