import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { MasterRefundRequestListPage } from "@gr8books/frontend/platform/ui/master/refund-requests/MasterRefundRequestListPage";

export const metadata: Metadata = {
  title: `Refund Requests | ${AppName}`,
  description: `Review subscriber return and refund requests for ${AppName}.`,
};

export default function Page() {
  return <MasterRefundRequestListPage />;
}
