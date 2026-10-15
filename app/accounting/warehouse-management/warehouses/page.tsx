import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { WarehouseListPage } from "@/app/src/products/accounting/ui/warehouse-management/warehouses/WarehouseListPage";

const PageTitle = "Warehouse Management";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function WarehousePage() {
  return <WarehouseListPage />;
}
