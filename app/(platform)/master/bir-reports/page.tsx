import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { MasterBirReportsPage } from "@/app/src/platform/master/ui/bir-reports/MasterBirReportsPage";

export const metadata: Metadata = {
	title: `BIR Reports | ${AppName}`,
	description: `Preview and export BIR report schedules in ${AppName}.`,
};

export default function Page() {
	return <MasterBirReportsPage />;
}
