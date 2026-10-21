import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { PurchaseRequestActionPage } from "@gr8books/books/ui/purchasing/purchase-request/form/PurchaseRequestPage";

const PageTitle = "Edit Purchase Request";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingPurchaseRequestEditPage() {
  return <PurchaseRequestActionPage />;
}
