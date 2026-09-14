import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { DisbursementTypeListPage } from "@/app/src/ui/modules/financial-maintenance/disbursement-type/DisbursementTypeListPage";

const PageTitle = "Disbursement Type";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function DisbursementTypePage() {
  return <DisbursementTypeListPage />;
}
