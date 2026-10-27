import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterSubscriberManagementFormPage } from "@gr8books/frontend/platform/ui/master/subscriber-management/MasterSubscriberManagementFormPage";

export const metadata: Metadata = {
	title: `Add Subscriber | ${AppName}`,
	description: `Create a master subscriber record for ${AppName}.`,
};

export default function Page() {
	return <MasterSubscriberManagementFormPage mode="add" />;
}
