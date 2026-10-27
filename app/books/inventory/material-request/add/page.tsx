import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MaterialRequestActionPage } from "@gr8books/frontend/products/books/ui/inventory/material-request/action/MaterialRequestActionPage";

const PageTitle = "Add Material Request";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryMaterialRequestAddPage() {
  return <MaterialRequestActionPage />;
}


