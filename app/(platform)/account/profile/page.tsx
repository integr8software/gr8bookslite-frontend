import type { Metadata } from "next";
import { AccountProfilePage } from "@gr8books/frontend/platform/ui/account/AccountProfilePage";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";

export const metadata: Metadata = {
  title: `Profile | ${AppName}`,
  description: `Manage your profile details in ${AppName}.`,
};

export default function Page() {
  return <AccountProfilePage />;
}
