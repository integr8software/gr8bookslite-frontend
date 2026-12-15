import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { AdvancesToSuppliersActionModes } from "@gr8books/frontend/products/books/constants/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersConstants";
import { AdvancesToSuppliersActionPage } from "@gr8books/frontend/products/books/ui/cash-disbursements/advances-to-suppliers/action/AdvancesToSuppliersActionPage";

const PageTitle = "View Advances To Suppliers";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementAdvancesToSuppliersViewPage() {
  return <AdvancesToSuppliersActionPage mode={AdvancesToSuppliersActionModes.View} />;
}


