import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PurchaseRequestActionPage } from "@gr8books/frontend/products/books/ui/purchasing/purchase-request/form/PurchaseRequestPage";

const PageTitle = "Add Purchase Request";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingPurchaseRequestAddPage() {
  return <PurchaseRequestActionPage />;
}
