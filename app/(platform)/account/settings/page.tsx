import type { Metadata } from "next";
import { AccountSettingsPage } from "@gr8books/platform/ui/account/AccountSettingsPage";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";

export const metadata: Metadata = {
  title: `Settings | ${AppName}`,
  description: `Manage your account settings in ${AppName}.`,
};

export default function Page() {
  return <AccountSettingsPage scope="account" />;
}
