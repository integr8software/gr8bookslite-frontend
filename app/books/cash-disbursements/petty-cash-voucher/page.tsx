import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PettyCashVoucherOverviewPage } from "@gr8books/frontend/products/books/ui/cash-disbursements/petty-cash-voucher/overview/PettyCashVoucherOverviewPage";

const PageTitle = "Petty Cash Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementPettyCashVoucherPage() {
  return <PettyCashVoucherOverviewPage />;
}
