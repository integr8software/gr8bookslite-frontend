import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { MasterSubscriberManagementCompanyPage } from "@/app/src/platform/master/ui/subscriber-management/MasterSubscriberManagementCompanyPage";

export const metadata: Metadata = {
	title: `Add Branch | ${AppName}`,
	description: `Add a subscriber company branch for ${AppName}.`,
};

type PageProps = {
	params: Promise<{ companyId: string; recordId: string }>;
};

export default async function Page({ params }: PageProps) {
	const { companyId, recordId } = await params;

	return (
		<MasterSubscriberManagementCompanyPage
			branchDrawerMode="add"
			companyId={companyId}
			recordId={recordId}
			section="branches"
		/>
	);
}
