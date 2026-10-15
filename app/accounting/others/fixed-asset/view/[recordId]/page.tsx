import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { FixedAssetAction } from "@/app/src/products/accounting/ui/others/fixed-asset/Action";

const PageTitle = "View Fixed Asset";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function OthersFixedAssetViewPage() {
  return <FixedAssetAction />;
}


