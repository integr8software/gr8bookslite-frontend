import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterModuleSystemFormPage } from "@gr8books/frontend/platform/ui/master/module-systems/MasterModuleSystemPage";

export const metadata: Metadata = {
	title: `Edit System | ${AppName}`,
	description: `Edit master module system for ${AppName}.`,
};

type EditModuleSystemPageProps = {
	params: Promise<{ recordId: string }>;
};

export default async function EditModuleSystemPage({
	params,
}: EditModuleSystemPageProps) {
	const { recordId } = await params;

	return <MasterModuleSystemFormPage mode="edit" recordId={recordId} />;
}
