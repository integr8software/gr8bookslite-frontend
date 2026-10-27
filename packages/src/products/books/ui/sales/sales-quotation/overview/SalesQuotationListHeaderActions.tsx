import Link from "next/link";
import { Plus } from "lucide-react";
import { SalesQuotationHref } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function SalesQuotationListHeaderActions() {
  return (
    <Link href={`${SalesQuotationHref}/add`} className={moduleHeaderActionClassNames.primary}>
      <Plus className="h-4 w-4" aria-hidden="true" />
      New Sales Quotation
    </Link>
  );
}
