import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterAddOnDetailsPage } from "@gr8books/frontend/platform/ui/master/add-ons/MasterAddOnDetailsPage";

export const metadata: Metadata = {
	title: `View Add-On | ${AppName}`,
	description: `View a master add-on record for ${AppName}.`,
};

type PageProps = {
	params: Promise<{ recordId: string }>;
};

export default async function Page({ params }: PageProps) {
	const { recordId } = await params;

	return <MasterAddOnDetailsPage recordId={recordId} />;
}
