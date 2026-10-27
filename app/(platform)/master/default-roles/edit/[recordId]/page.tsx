import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterDefaultRoleFormPage } from "@gr8books/frontend/platform/ui/master/default-roles/MasterDefaultRoleFormPage";

export const metadata: Metadata = {
	title: `Edit Default Role | ${AppName}`,
	description: `Edit a default company role record for ${AppName}.`,
};

type PageProps = {
	params: Promise<{ recordId: string }>;
};

export default async function Page({ params }: PageProps) {
	const { recordId } = await params;

	return <MasterDefaultRoleFormPage mode="edit" recordId={recordId} />;
}
