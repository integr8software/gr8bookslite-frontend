import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { CollectionReceiptListPage } from "@/app/src/products/accounting/ui/cash-receipt/collection-receipt/overview/CollectionReceiptListPage";

const PageTitle = "Collection Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptCollectionReceiptPage() {
  return <CollectionReceiptListPage />;
}
