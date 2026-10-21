import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { CashVoucherOverviewPage } from "@gr8books/books/ui/cash-disbursement/cash-voucher/overview/CashVoucherOverviewPage";

const PageTitle = "Cash Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementCashVoucherPage() {
  return <CashVoucherOverviewPage />;
}
