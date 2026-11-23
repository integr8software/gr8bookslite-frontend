import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PcfRfFundListPage } from "@gr8books/frontend/products/books/ui/financial-maintenance/pcf-rf-fund/PcfRfFundListPage";

export const metadata: Metadata = {
  title: `PCF/RF Fund Maintenance | ${AppName}`,
  description: `PCF/RF Fund Maintenance for ${AppName}.`,
};

export default function Page() {
  return <PcfRfFundListPage />;
}
