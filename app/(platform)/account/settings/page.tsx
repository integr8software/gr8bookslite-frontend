import type { Metadata } from "next";
import { AccountSettingsPage } from "@/app/src/platform/account/ui/AccountSettingsPage";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";

export const metadata: Metadata = {
  title: `Settings | ${AppName}`,
  description: `Manage your account settings in ${AppName}.`,
};

export default function Page() {
  return <AccountSettingsPage scope="account" />;
}
