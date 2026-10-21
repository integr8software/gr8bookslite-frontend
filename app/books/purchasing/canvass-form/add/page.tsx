import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { CanvassFormActionPage } from "@gr8books/books/ui/purchasing/canvass-form/form/CanvassFormPage";

const PageTitle = "Add Canvass Order";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PurchasingCanvassFormAddPage() {
  return <CanvassFormActionPage />;
}
