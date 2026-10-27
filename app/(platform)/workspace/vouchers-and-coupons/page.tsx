import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { WorkspaceVouchersAndCouponsPage } from "@gr8books/frontend/platform/ui/workspace/vouchers-and-coupons/WorkspaceVouchersAndCouponsPage";

export const metadata: Metadata = {
  title: `Vouchers and Coupons | ${AppName}`,
  description: `Workspace vouchers and coupons assigned from subscriber master data for ${AppName}.`,
};

export default function VouchersAndCouponsPage() {
  return <WorkspaceVouchersAndCouponsPage />;
}
