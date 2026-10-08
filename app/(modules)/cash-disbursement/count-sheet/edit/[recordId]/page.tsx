import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { CountSheetEditPage } from "@/app/src/ui/modules/cash-disbursement/count-sheet/form/CountSheetEditPage";

const PageTitle = "Edit Count Sheet";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementCountSheetEditPage() {
  return <CountSheetEditPage />;
}
