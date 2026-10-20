import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { MasterPlanAndPackageDetailsPage } from "@/app/src/platform/master/ui/plan-and-packages/MasterPlanAndPackageDetailsPage";

export const metadata: Metadata = {
	title: `View Plan | ${AppName}`,
	description: `View a master plan and package record for ${AppName}.`,
};

type PageProps = {
	params: Promise<{ recordId: string }>;
};

export default async function Page({ params }: PageProps) {
	const { recordId } = await params;

	return <MasterPlanAndPackageDetailsPage recordId={recordId} />;
}
