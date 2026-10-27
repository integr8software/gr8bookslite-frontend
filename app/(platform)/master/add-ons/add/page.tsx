import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterAddOnFormPage } from "@gr8books/frontend/platform/ui/master/add-ons/MasterAddOnFormPage";

export const metadata: Metadata = {
	title: `Add Add-On | ${AppName}`,
	description: `Add a master add-on record for ${AppName}.`,
};

export default function Page() {
	return <MasterAddOnFormPage mode="add" />;
}
