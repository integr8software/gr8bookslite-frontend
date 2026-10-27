import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterSubscriberManagementCompanyPage } from "@gr8books/frontend/platform/ui/master/subscriber-management/MasterSubscriberManagementCompanyPage";

export const metadata: Metadata = {
	title: `Billing & Invoices | ${AppName}`,
	description: `View subscriber company billing and invoices for ${AppName}.`,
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
			section="billing-and-invoices"
		/>
	);
}
