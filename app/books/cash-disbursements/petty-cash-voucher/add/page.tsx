import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PettyCashVoucherFormModes } from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-voucher/PettyCashVoucherConstants";
import { PettyCashVoucherActionPage } from "@gr8books/frontend/products/books/ui/cash-disbursements/petty-cash-voucher/action/PettyCashVoucherActionPage";

const PageTitle = "Add Petty Cash Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementPettyCashVoucherAddPage() {
  return <PettyCashVoucherActionPage mode={PettyCashVoucherFormModes.Add} />;
}
