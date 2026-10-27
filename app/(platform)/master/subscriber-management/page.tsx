import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterSubscriberManagementListPage } from "@gr8books/frontend/platform/ui/master/subscriber-management/MasterSubscriberManagementListPage";

export const metadata: Metadata = {
  title: `Subscriber Management | ${AppName}`,
  description: `Master subscriber management and billing review for ${AppName}.`,
};

export default function MasterSubscriberManagementPage() {
  return <MasterSubscriberManagementListPage />;
}
