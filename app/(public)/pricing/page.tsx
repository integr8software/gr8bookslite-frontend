import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { PricingPage } from "@gr8books/frontend/public-site/pricing/ui/PricingPage";

export const metadata: Metadata = {
  title: `Pricing | ${AppName}`,
  description: `Choose the ${AppName} plan that fits your business stage.`,
};

export default async function PricingRoute({ searchParams }: { searchParams: Promise<{ platform?: string }> }) {
  const params = await searchParams;
  const platform = ["accounting", "payroll", "crm", "suite"].includes(params.platform ?? "")
    ? (params.platform as "accounting" | "payroll" | "crm" | "suite")
    : undefined;
  return <PricingPage initialPlatform={platform} />;
}
