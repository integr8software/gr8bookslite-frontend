import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { CashVoucherActionPage } from "@/app/src/products/accounting/ui/cash-disbursement/cash-voucher/action/CashVoucherActionPage";

const PageTitle = "Edit Cash Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementCashVoucherEditPage() {
  return <CashVoucherActionPage />;
}
