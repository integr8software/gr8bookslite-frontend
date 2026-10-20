import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { MasterSubscriberManagementCompanyPage } from "@/app/src/platform/master/ui/subscriber-management/MasterSubscriberManagementCompanyPage";

export const metadata: Metadata = {
	title: `Edit Company Information | ${AppName}`,
	description: `Edit subscriber company information for ${AppName}.`,
};

type PageProps = {
	params: Promise<{ companyId: string; recordId: string }>;
};

export default async function Page({ params }: PageProps) {
	const { companyId, recordId } = await params;

	return (
		<MasterSubscriberManagementCompanyPage
			companyId={companyId}
			isEditingCompanyInformation
			recordId={recordId}
			section="company-information"
		/>
	);
}
