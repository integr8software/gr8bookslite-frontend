import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { MasterBirReportsPage } from "@/app/src/ui/master/bir-reports/MasterBirReportsPage";

export const metadata: Metadata = {
	title: `BIR Reports | ${AppName}`,
	description: `Preview and export BIR report schedules in ${AppName}.`,
};

export default function Page() {
	return <MasterBirReportsPage />;
}
