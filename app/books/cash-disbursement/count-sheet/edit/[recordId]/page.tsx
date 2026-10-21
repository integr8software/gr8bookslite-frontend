import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { CountSheetEditPage } from "@gr8books/books/ui/cash-disbursement/count-sheet/form/CountSheetEditPage";

const PageTitle = "Edit Count Sheet";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementCountSheetEditPage() {
  return <CountSheetEditPage />;
}
