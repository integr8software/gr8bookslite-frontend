import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { AccountsPayableVoucherFormPage } from "@gr8books/frontend/products/books/ui/accounts-payable/accounts-payable-voucher/form/AccountsPayableVoucherFormPage";
import type { Metadata } from "next";

const PageTitle = "View Accounts Payable Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function AccountsPayableAccountsPayableVoucherViewPage() {
  return <AccountsPayableVoucherFormPage />;
}


