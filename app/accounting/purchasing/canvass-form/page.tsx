import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { CanvassFormOverviewPage } from "@/app/src/products/accounting/ui/purchasing/canvass-form/overview/CanvassFormOverviewPage";

const PageTitle = "Canvass Order";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingCanvassFormPage() {
  return <CanvassFormOverviewPage />;
}


