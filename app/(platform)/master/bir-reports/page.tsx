import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterBirReportsPage } from "@gr8books/frontend/platform/ui/master/bir-reports/MasterBirReportsPage";

export const metadata: Metadata = {
	title: `BIR Reports | ${AppName}`,
	description: `Preview and export BIR report schedules in ${AppName}.`,
};

export default function Page() {
	return <MasterBirReportsPage />;
}
