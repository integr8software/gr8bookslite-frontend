import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { FixedAssetAction } from "@gr8books/books/ui/others/fixed-asset/Action";

const PageTitle = "Edit Fixed Asset";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function OthersFixedAssetEditPage() {
  return <FixedAssetAction />;
}


