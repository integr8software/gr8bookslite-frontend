import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { CanvassFormActionPage } from "@/app/src/products/accounting/ui/purchasing/canvass-form/form/CanvassFormPage";

const PageTitle = "Edit Canvass Order";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingCanvassFormEditPage() {
  return <CanvassFormActionPage />;
}
