import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { CountSheetForm } from "@/app/src/ui/modules/cash-disbursement/count-sheet/form/CountSheetForm";

const PageTitle = "Add Count Sheet";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementCountSheetAddPage() {
  return <CountSheetForm />;
}
