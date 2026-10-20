import type { Metadata } from "next";
import { AccountProfilePage } from "@/app/src/platform/account/ui/AccountProfilePage";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";

export const metadata: Metadata = {
  title: `Profile | ${AppName}`,
  description: `Manage your profile details in ${AppName}.`,
};

export default function Page() {
  return <AccountProfilePage />;
}
