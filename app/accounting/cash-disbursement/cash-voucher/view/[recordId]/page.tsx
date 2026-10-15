import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { CashVoucherActionPage } from "@/app/src/products/accounting/ui/cash-disbursement/cash-voucher/action/CashVoucherActionPage";

const PageTitle = "View Cash Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementCashVoucherViewPage() {
  return <CashVoucherActionPage />;
}
