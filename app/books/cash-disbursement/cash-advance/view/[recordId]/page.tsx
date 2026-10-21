import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { CashAdvanceActionModes } from "@gr8books/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { CashAdvanceActionPage } from "@gr8books/books/ui/cash-disbursement/cash-advance/action/CashAdvanceActionPage";

const PageTitle = "View Cash Advance";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementCashAdvanceViewPage() {
  return <CashAdvanceActionPage mode={CashAdvanceActionModes.View} />;
}


