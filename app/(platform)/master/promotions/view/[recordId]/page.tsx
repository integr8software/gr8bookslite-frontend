import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { MasterPromotionDetailsPage } from "@gr8books/platform/ui/master/promotions/MasterPromotionDetailsPage";

export const metadata: Metadata = {
	title: `View Promotion | ${AppName}`,
	description: `View a master promotion record for ${AppName}.`,
};

type PageProps = {
	params: Promise<{ recordId: string }>;
};

export default async function Page({ params }: PageProps) {
	const { recordId } = await params;

	return <MasterPromotionDetailsPage recordId={recordId} />;
}
