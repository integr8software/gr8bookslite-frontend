import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterModuleSystemFormPage } from "@gr8books/frontend/platform/ui/master/module-systems/MasterModuleSystemPage";

export const metadata: Metadata = {
	title: `Add System | ${AppName}`,
	description: `Add master module system for ${AppName}.`,
};

export default function AddModuleSystemPage() {
	return <MasterModuleSystemFormPage mode="add" />;
}
