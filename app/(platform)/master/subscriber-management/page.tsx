import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { MasterSubscriberManagementListPage } from "@/app/src/platform/master/ui/subscriber-management/MasterSubscriberManagementListPage";

export const metadata: Metadata = {
  title: `Subscriber Management | ${AppName}`,
  description: `Master subscriber management and billing review for ${AppName}.`,
};

export default function MasterSubscriberManagementPage() {
  return <MasterSubscriberManagementListPage />;
}
