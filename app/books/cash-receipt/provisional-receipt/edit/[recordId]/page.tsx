import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { ProvisionalReceiptActionPage } from "@gr8books/books/ui/cash-receipt/provisional-receipt/form/ProvisionalReceiptActionPage";

const PageTitle = "Edit Provisional Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptProvisionalReceiptEditPage() {
  return <ProvisionalReceiptActionPage />;
}
