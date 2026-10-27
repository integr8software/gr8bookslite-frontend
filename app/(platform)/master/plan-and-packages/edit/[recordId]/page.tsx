import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterPlanAndPackageFormPage } from "@gr8books/frontend/platform/ui/master/plan-and-packages/MasterPlanAndPackageFormPage";

export const metadata: Metadata = {
	title: `Edit Plan | ${AppName}`,
	description: `Edit a master plan and package record for ${AppName}.`,
};

type PageProps = {
	params: Promise<{ recordId: string }>;
};

export default async function Page({ params }: PageProps) {
	const { recordId } = await params;

	return <MasterPlanAndPackageFormPage mode="edit" recordId={recordId} />;
}
