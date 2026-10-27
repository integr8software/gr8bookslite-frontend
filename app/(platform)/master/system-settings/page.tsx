import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { AccountSettingsPage } from "@gr8books/frontend/platform/ui/account/AccountSettingsPage";

export const metadata: Metadata = {
	title: `Master Settings | ${AppName}`,
	description: `Master account settings for ${AppName}.`,
};

export default function MasterSettingsPage() {
	return <AccountSettingsPage scope="master" />;
}
