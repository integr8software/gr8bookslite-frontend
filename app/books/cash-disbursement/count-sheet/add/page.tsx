import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { CountSheetForm } from "@gr8books/books/ui/cash-disbursement/count-sheet/form/CountSheetForm";

const PageTitle = "Add Count Sheet";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementCountSheetAddPage() {
  return <CountSheetForm />;
}
