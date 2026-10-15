import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { AccountSettingsPage } from "@/app/src/platform/account/ui/AccountSettingsPage";

export const metadata: Metadata = {
	title: `Master Settings | ${AppName}`,
	description: `Master account settings for ${AppName}.`,
};

export default function MasterSettingsPage() {
	return <AccountSettingsPage scope="master" />;
}
