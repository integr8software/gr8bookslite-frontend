import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { DisbursementVoucherActionModes } from "@/app/src/products/accounting/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { DisbursementVoucherActionPage } from "@/app/src/products/accounting/ui/cash-disbursement/disbursement-voucher/action/DisbursementVoucherActionPage";

const PageTitle = "Edit Disbursement Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementDisbursementVoucherEditPage() {
  return <DisbursementVoucherActionPage mode={DisbursementVoucherActionModes.Edit} />;
}
