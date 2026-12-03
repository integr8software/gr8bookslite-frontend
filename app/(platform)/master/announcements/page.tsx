import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterAnnouncementListPage } from "@gr8books/frontend/platform/ui/master/announcements/MasterAnnouncementListPage";

export const metadata: Metadata = {
	title: `Announcements | ${AppName}`,
	description: `Manage master announcements, audiences, and schedules for ${AppName}.`,
};

export default function Page() {
	return <MasterAnnouncementListPage />;
}
