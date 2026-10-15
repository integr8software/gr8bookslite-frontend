import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { ProvisionalReceiptListPage } from "@/app/src/products/accounting/ui/cash-receipt/provisional-receipt/overview/ProvisionalReceiptListPage";

const PageTitle = "Provisional Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptProvisionalReceiptPage() {
  return <ProvisionalReceiptListPage />;
}
