import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { MasterDefaultRoleFormPage } from "@/app/src/platform/master/ui/default-roles/MasterDefaultRoleFormPage";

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
