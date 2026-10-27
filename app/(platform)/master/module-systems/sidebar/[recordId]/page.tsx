import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterModuleSystemSidebarPage } from "@gr8books/frontend/platform/ui/master/module-systems/MasterModuleSystemPage";

export const metadata: Metadata = {
	title: `System Sidebar | ${AppName}`,
	description: `Configure master module system sidebar for ${AppName}.`,
};

type ModuleSystemSidebarPageProps = {
	params: Promise<{ recordId: string }>;
};

export default async function ModuleSystemSidebarPage({
	params,
}: ModuleSystemSidebarPageProps) {
	const { recordId } = await params;

	return <MasterModuleSystemSidebarPage recordId={recordId} />;
}
