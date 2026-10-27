import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CanvassFormActionPage } from "@gr8books/frontend/products/books/ui/purchasing/canvass-form/form/CanvassFormPage";

const PageTitle = "Edit Canvass Order";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingCanvassFormEditPage() {
  return <CanvassFormActionPage />;
}
