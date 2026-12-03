import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterAnnouncementFormPage } from "@gr8books/frontend/platform/ui/master/announcements/MasterAnnouncementFormPage";

export const metadata: Metadata = {
	title: `Create Announcement | ${AppName}`,
	description: `Create an announcement for ${AppName}.`,
};

export default function Page() {
	return <MasterAnnouncementFormPage mode="add" />;
}
