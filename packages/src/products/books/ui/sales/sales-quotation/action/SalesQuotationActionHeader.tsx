import Link from "next/link";
import { ArrowLeft, Printer, Save } from "lucide-react";
import { SalesQuotationHref } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import type { useSalesQuotationActionPage } from "@gr8books/frontend/products/books/hooks/sales/sales-quotation/useSalesQuotationActionPage";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

type SalesQuotationActionHeaderProps = {
  page: ReturnType<typeof useSalesQuotationActionPage>;
};

export function SalesQuotationActionHeader({ page }: SalesQuotationActionHeaderProps) {
  return (
    <>
      <Link href={SalesQuotationHref} className={moduleHeaderActionClassNames.secondary}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        List
      </Link>
      <button type="button" onClick={() => page.setShowPreview((current) => !current)} className={moduleHeaderActionClassNames.secondary}>
        <Printer className="h-4 w-4" aria-hidden="true" />
        {page.showPreview ? "Hide Preview" : "Preview"}
      </button>
      {page.mode === "view" ? (
        <Link href={`${SalesQuotationHref}/edit/${page.existingRequest?.id ?? ""}`} className={moduleHeaderActionClassNames.primary}>
          <Save className="h-4 w-4" aria-hidden="true" />
          Edit
        </Link>
      ) : (
        <button
          type="button"
          disabled={page.isSubmitting}
          onClick={() => page.handleSubmit()}
          className={`${moduleHeaderActionClassNames.primary} disabled:cursor-not-allowed disabled:opacity-60`}
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {page.isSubmitting ? "Saving..." : "Save"}
        </button>
      )}
    </>
  );
}
