import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { DisbursementVoucherActionModes } from "@/app/src/products/accounting/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { DisbursementVoucherActionPage } from "@/app/src/products/accounting/ui/cash-disbursement/disbursement-voucher/action/DisbursementVoucherActionPage";

const PageTitle = "Add Disbursement Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementDisbursementVoucherAddPage() {
  return <DisbursementVoucherActionPage mode={DisbursementVoucherActionModes.Add} />;
}
