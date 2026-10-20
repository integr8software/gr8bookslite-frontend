import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { MasterModuleSystemDetailsPage } from "@/app/src/platform/master/ui/module-systems/MasterModuleSystemPage";

export const metadata: Metadata = {
	title: `View System | ${AppName}`,
	description: `View master module system for ${AppName}.`,
};

type ViewModuleSystemPageProps = {
	params: Promise<{ recordId: string }>;
};

export default async function ViewModuleSystemPage({
	params,
}: ViewModuleSystemPageProps) {
	const { recordId } = await params;

	return <MasterModuleSystemDetailsPage recordId={recordId} />;
}
