import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { PettyCashVoucherOverviewPage } from "@/app/src/products/accounting/ui/cash-disbursement/petty-cash-voucher/overview/PettyCashVoucherOverviewPage";

const PageTitle = "Petty Cash Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementPettyCashVoucherPage() {
  return <PettyCashVoucherOverviewPage />;
}
