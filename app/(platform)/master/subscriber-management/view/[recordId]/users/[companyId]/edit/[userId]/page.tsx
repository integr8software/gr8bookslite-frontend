import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterSubscriberManagementCompanyPage } from "@gr8books/frontend/platform/ui/master/subscriber-management/MasterSubscriberManagementCompanyPage";

export const metadata: Metadata = {
	title: `Edit User | ${AppName}`,
	description: `Edit a subscriber company user for ${AppName}.`,
};

type PageProps = {
	params: Promise<{ companyId: string; recordId: string; userId: string }>;
};

export default async function Page({ params }: PageProps) {
	const { companyId, recordId, userId } = await params;

	return (
		<MasterSubscriberManagementCompanyPage
			companyId={companyId}
			recordId={recordId}
			section="users"
			userDrawerMode="edit"
			userId={userId}
		/>
	);
}
