import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { RevolvingFundReplenishmentLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function RevolvingFundReplenishmentNotFound() {
  return (
    <section className="grid gap-4 rounded-lg border border-darknavy/10 bg-white p-5">
      <h1 className="text-xl font-semibold text-darknavy">Revolving fund replenishment not found</h1>
      <p className="text-sm text-darknavy/60">The requested revolving fund replenishment record is unavailable.</p>
      <Link href={RevolvingFundReplenishmentLink} className={`${moduleHeaderActionClassNames.secondary} w-fit`}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back
      </Link>
    </section>
  );
}
