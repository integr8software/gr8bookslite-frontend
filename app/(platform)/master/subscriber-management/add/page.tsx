import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { MasterSubscriberManagementFormPage } from "@/app/src/platform/master/ui/subscriber-management/MasterSubscriberManagementFormPage";

export const metadata: Metadata = {
	title: `Add Subscriber | ${AppName}`,
	description: `Create a master subscriber record for ${AppName}.`,
};

export default function Page() {
	return <MasterSubscriberManagementFormPage mode="add" />;
}
