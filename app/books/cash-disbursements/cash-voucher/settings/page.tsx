import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CashVoucherSettingsPage } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/settings/CashVoucherSettingsPage";

const PageTitle = "Cash Voucher Settings";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementCashVoucherSettingsPage() {
  return <CashVoucherSettingsPage />;
}
