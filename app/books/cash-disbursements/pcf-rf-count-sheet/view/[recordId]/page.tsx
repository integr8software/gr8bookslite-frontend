import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PcfRfCountSheetViewPage } from "@gr8books/frontend/products/books/ui/cash-disbursements/pcf-rf-count-sheet/action/PcfRfCountSheetViewPage";

const PageTitle = "View PCF/RF Count Sheet";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementPcfRfCountSheetViewPage() {
  return <PcfRfCountSheetViewPage />;
}
