import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PcfRfCountSheetListPage } from "@gr8books/frontend/products/books/ui/cash-disbursements/pcf-rf-count-sheet/overview/PcfRfCountSheetListPage";

const PageTitle = "PCF/RF Count Sheet";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementPcfRfCountSheetPage() {
  return <PcfRfCountSheetListPage />;
}
