import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PettyCashVoucherFormModes } from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-voucher/PettyCashVoucherConstants";
import { PettyCashVoucherActionPage } from "@gr8books/frontend/products/books/ui/cash-disbursements/petty-cash-voucher/action/PettyCashVoucherActionPage";

const PageTitle = "View Petty Cash Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

type Props = {
  params: Promise<{ recordId: string }>;
};

export default async function CashDisbursementPettyCashVoucherViewPage({ params }: Props) {
  await params;
  return <PettyCashVoucherActionPage mode={PettyCashVoucherFormModes.View} />;
}
