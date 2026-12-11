import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { QueryGeneratorPage } from "@gr8books/frontend/products/books/ui/others/query-generator/QueryGeneratorPage";

export const metadata: Metadata = { title: `Query Generator | ${AppName}` };

export default function Page() {
  return <QueryGeneratorPage />;
}
