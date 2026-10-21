import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { CashVoucherActionPage } from "@gr8books/books/ui/cash-disbursement/cash-voucher/action/CashVoucherActionPage";

const PageTitle = "View Cash Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementCashVoucherViewPage() {
  return <CashVoucherActionPage />;
}
