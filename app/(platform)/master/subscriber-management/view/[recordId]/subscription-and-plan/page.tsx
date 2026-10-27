import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterSubscriberManagementCompanyPage } from "@gr8books/frontend/platform/ui/master/subscriber-management/MasterSubscriberManagementCompanyPage";

export const metadata: Metadata = {
	title: `Subscription & Plan | ${AppName}`,
	description: `View subscriber company subscription and plan details for ${AppName}.`,
};

type PageProps = {
	params: Promise<{ recordId: string }>;
	searchParams: Promise<{ companyId?: string | string[] }>;
};

export default async function Page({ params, searchParams }: PageProps) {
	const { recordId } = await params;
	const { companyId } = await searchParams;
	const selectedCompanyId = Array.isArray(companyId) ? companyId[0] : companyId;

	return (
		<MasterSubscriberManagementCompanyPage
			companyId={selectedCompanyId}
			recordId={recordId}
			section="subscription-and-plan"
		/>
	);
}
