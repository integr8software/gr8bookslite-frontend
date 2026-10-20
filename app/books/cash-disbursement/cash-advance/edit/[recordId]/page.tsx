import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { CashAdvanceActionModes } from "@/app/src/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { CashAdvanceActionPage } from "@/app/src/products/books/ui/cash-disbursement/cash-advance/action/CashAdvanceActionPage";

const PageTitle = "Edit Cash Advance";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementCashAdvanceEditPage() {
  return <CashAdvanceActionPage mode={CashAdvanceActionModes.Edit} />;
}


