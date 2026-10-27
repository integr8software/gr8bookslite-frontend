import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MaterialRequestListPage } from "@gr8books/frontend/products/books/ui/inventory/material-request/overview/MaterialRequestListPage";

const PageTitle = "Material Request";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryMaterialRequestPage() {
  return <MaterialRequestListPage />;
}


