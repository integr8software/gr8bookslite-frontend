import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { MasterAddOnListPage } from "@gr8books/platform/ui/master/add-ons/MasterAddOnListPage";

export const metadata: Metadata = {
	title: `Add-Ons | ${AppName}`,
	description: `Master add-on records for ${AppName}.`,
};

export default function Page() {
	return <MasterAddOnListPage />;
}
