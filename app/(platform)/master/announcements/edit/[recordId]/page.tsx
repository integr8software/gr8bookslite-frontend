import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterAnnouncementFormPage } from "@gr8books/frontend/platform/ui/master/announcements/MasterAnnouncementFormPage";

export const metadata: Metadata = {
	title: `Edit Announcement | ${AppName}`,
	description: `Edit an announcement for ${AppName}.`,
};

type PageProps = {
	params: Promise<{ recordId: string }>;
};

export default async function Page({ params }: PageProps) {
	const { recordId } = await params;

	return <MasterAnnouncementFormPage mode="edit" recordId={recordId} />;
}
