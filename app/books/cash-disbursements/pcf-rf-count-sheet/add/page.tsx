import { Suspense } from "react";
import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PcfRfCountSheetFormPage } from "@gr8books/frontend/products/books/ui/cash-disbursements/pcf-rf-count-sheet/action/PcfRfCountSheetFormPage";

const PageTitle = "Add PCF/RF Count Sheet";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementPcfRfCountSheetAddPage() {
  return (
    <Suspense fallback={null}>
      <PcfRfCountSheetFormPage />
    </Suspense>
  );
}
