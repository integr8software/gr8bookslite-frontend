import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { AdvancesToSuppliersActionModes } from "@/app/src/products/accounting/constants/cash-disbursement/advances-to-suppliers/AdvancesToSuppliersConstants";
import { AdvancesToSuppliersActionPage } from "@/app/src/products/accounting/ui/cash-disbursement/advances-to-suppliers/action/AdvancesToSuppliersActionPage";

const PageTitle = "Edit Advances To Suppliers";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementAdvancesToSuppliersEditPage() {
  return <AdvancesToSuppliersActionPage mode={AdvancesToSuppliersActionModes.Edit} />;
}


