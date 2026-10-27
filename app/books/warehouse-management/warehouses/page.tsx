import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { WarehouseListPage } from "@gr8books/frontend/products/books/ui/warehouse-management/warehouses/WarehouseListPage";

const PageTitle = "Warehouse Management";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function WarehousePage() {
  return <WarehouseListPage />;
}
