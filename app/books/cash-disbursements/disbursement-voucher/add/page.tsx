import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { DisbursementVoucherActionModes } from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";
import { DisbursementVoucherActionPage } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/action/DisbursementVoucherActionPage";

const PageTitle = "Add Disbursement Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementDisbursementVoucherAddPage() {
  return <DisbursementVoucherActionPage mode={DisbursementVoucherActionModes.Add} />;
}
