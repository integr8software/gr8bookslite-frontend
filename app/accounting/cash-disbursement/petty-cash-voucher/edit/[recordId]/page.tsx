import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { PettyCashVoucherFormModes } from "@/app/src/products/accounting/constants/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import { PettyCashVoucherActionPage } from "@/app/src/products/accounting/ui/cash-disbursement/petty-cash-voucher/action/PettyCashVoucherActionPage";

const PageTitle = "Edit Petty Cash Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

type Props = {
  params: Promise<{ recordId: string }>;
};

export default async function CashDisbursementPettyCashVoucherEditPage({ params }: Props) {
  await params;
  return <PettyCashVoucherActionPage mode={PettyCashVoucherFormModes.Edit} />;
}
