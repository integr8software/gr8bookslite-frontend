import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { MasterModuleSystemPage } from "@gr8books/platform/ui/master/module-systems/MasterModuleSystemPage";

export const metadata: Metadata = {
	title: `System Maintenance | ${AppName}`,
	description: `Master system maintenance for ${AppName}.`,
};

export default function ModuleSystemsPage() {
	return <MasterModuleSystemPage />;
}
