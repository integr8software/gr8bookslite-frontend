import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { FixedAssetMain } from "@gr8books/frontend/products/books/ui/other-transactions/fixed-asset/Main";

const PageTitle = "Fixed Asset";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function OthersFixedAssetPage() {
  return <FixedAssetMain />;
}


