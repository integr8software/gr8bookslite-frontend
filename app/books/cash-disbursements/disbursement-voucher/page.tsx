import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { DisbursementVoucherOverviewPage } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/overview/DisbursementVoucherOverviewPage";

const PageTitle = "Disbursement Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementDisbursementVoucherPage() {
  return <DisbursementVoucherOverviewPage />;
}


