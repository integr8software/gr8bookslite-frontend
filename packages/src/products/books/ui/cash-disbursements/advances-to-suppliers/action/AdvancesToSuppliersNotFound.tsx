import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdvancesToSuppliersLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersConstants";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function AdvancesToSuppliersNotFound() {
  return (
    <section className="grid gap-4 rounded-lg border border-darknavy/10 bg-white p-5">
      <h1 className="text-xl font-semibold text-darknavy">Advances to Suppliers record not found</h1>
      <p className="text-sm text-darknavy/60">The requested Advances to Suppliers record is unavailable.</p>
      <Link href={AdvancesToSuppliersLink} className={`${moduleHeaderActionClassNames.secondary} w-fit`}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back
      </Link>
    </section>
  );
}
