import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { MasterAddOnListPage } from "@/app/src/platform/master/ui/add-ons/MasterAddOnListPage";

export const metadata: Metadata = {
	title: `Add-Ons | ${AppName}`,
	description: `Master add-on records for ${AppName}.`,
};

export default function Page() {
	return <MasterAddOnListPage />;
}
