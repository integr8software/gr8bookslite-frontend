import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { AccountsPayableVoucherFormPage } from "@/app/src/products/accounting/ui/accounts-payable/accounts-payable-voucher/form/AccountsPayableVoucherFormPage";
import type { Metadata } from "next";

const PageTitle = "Edit Accounts Payable Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function AccountsPayableAccountsPayableVoucherEditPage() {
  return <AccountsPayableVoucherFormPage />;
}


