import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { MaterialRequestActionPage } from "@/app/src/products/accounting/ui/inventory/material-request/action/MaterialRequestActionPage";

const PageTitle = "Edit Material Request";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function InventoryMaterialRequestEditPage() {
  return <MaterialRequestActionPage />;
}


