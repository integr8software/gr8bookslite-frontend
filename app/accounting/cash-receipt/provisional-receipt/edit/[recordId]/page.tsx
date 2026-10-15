import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { ProvisionalReceiptActionPage } from "@/app/src/products/accounting/ui/cash-receipt/provisional-receipt/form/ProvisionalReceiptActionPage";

const PageTitle = "Edit Provisional Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptProvisionalReceiptEditPage() {
  return <ProvisionalReceiptActionPage />;
}
