import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterSubscriberManagementFormPage } from "@gr8books/frontend/platform/ui/master/subscriber-management/MasterSubscriberManagementFormPage";

export const metadata: Metadata = {
	title: `Edit Subscriber | ${AppName}`,
	description: `Edit a master subscriber record for ${AppName}.`,
};

type PageProps = {
	params: Promise<{ recordId: string }>;
	searchParams: Promise<{ from?: string | string[] }>;
};

export default async function Page({ params, searchParams }: PageProps) {
	const { recordId } = await params;
	const { from } = await searchParams;

	return (
		<MasterSubscriberManagementFormPage
			mode="edit"
			recordId={recordId}
			returnSource={from === "view" ? "view" : "list"}
		/>
	);
}
