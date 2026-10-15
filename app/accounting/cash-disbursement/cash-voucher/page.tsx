import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { CashVoucherOverviewPage } from "@/app/src/products/accounting/ui/cash-disbursement/cash-voucher/overview/CashVoucherOverviewPage";

const PageTitle = "Cash Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementCashVoucherPage() {
  return <CashVoucherOverviewPage />;
}
