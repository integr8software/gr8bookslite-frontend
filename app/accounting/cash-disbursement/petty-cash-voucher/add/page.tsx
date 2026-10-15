import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { PettyCashVoucherFormModes } from "@/app/src/products/accounting/constants/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import { PettyCashVoucherActionPage } from "@/app/src/products/accounting/ui/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherActionPage";

const PageTitle = "Add Petty Cash Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementPettyCashVoucherAddPage() {
  return <PettyCashVoucherActionPage mode={PettyCashVoucherFormModes.Add} />;
}
