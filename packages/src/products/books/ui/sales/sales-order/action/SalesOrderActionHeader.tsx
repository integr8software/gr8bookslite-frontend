import Link from "next/link";
import { ArrowLeft, FileText, Printer, Save } from "lucide-react";
import { SalesOrderHref } from "@gr8books/frontend/products/books/constants/sales/sales-order/SalesOrderConstants";
import { getSalesQuotationTotal } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import type { useSalesOrderActionPage } from "@gr8books/frontend/products/books/hooks/sales/sales-order/useSalesOrderActionPage";
import { ModuleHeader, moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { TransactionCopyFromDropdown } from "@gr8books/frontend/products/books/ui/transactions/copy-from/TransactionCopyFromDropdown";

type SalesOrderActionHeaderProps = {
  page: ReturnType<typeof useSalesOrderActionPage>;
  isPreviewOpen: boolean;
  onTogglePreview: () => void;
};

export function SalesOrderActionHeader({ isPreviewOpen, onTogglePreview, page }: SalesOrderActionHeaderProps) {
  return (
    <ModuleHeader
      variant="panel"
      titleAs="h1"
      title={page.mode === "add" ? "New Sales Order" : `Sales Order ${page.values.transNo}`}
      description="Capture order details or copy an approved sales quotation."
      eyebrow={
        <>
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          Sales document
        </>
      }
      actions={
        <>
          <Link href={SalesOrderHref} className={moduleHeaderActionClassNames.secondary}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            List
          </Link>
          <button type="button" onClick={onTogglePreview} className={moduleHeaderActionClassNames.secondary}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            {isPreviewOpen ? "Hide Preview" : "Preview"}
          </button>
          {!page.isReadonly && !page.values.referenceNo ? (
            <TransactionCopyFromDropdown
              selectionMode="single"
              sources={["Sales Quotation"]}
              records={page.quotations.map((quotation) => ({
                id: quotation.id,
                source: "Sales Quotation",
                sourceNo: quotation.transNo,
                documentDate: quotation.prDate,
                partyName: quotation.partyName,
                amount: String(getSalesQuotationTotal(quotation)),
                remarks: quotation.remarks,
              }))}
              onApply={(ids) => {
                const quotation = page.quotations.find((record) => record.id === ids[0]);
                if (quotation) page.copyFromQuotation(quotation);
              }}
            />
          ) : null}
          {page.isReadonly ? (
            <Link href={`${SalesOrderHref}/edit/${page.existingOrder?.id ?? ""}`} className={moduleHeaderActionClassNames.primary}>
              <Save className="h-4 w-4" aria-hidden="true" />
              Edit
            </Link>
          ) : (
            <button type="button" onClick={() => page.save()} disabled={page.isSubmitting} className={moduleHeaderActionClassNames.primary}>
              <Save className="h-4 w-4" aria-hidden="true" />
              {page.isSubmitting ? "Saving…" : "Save"}
            </button>
          )}
        </>
      }
    />
  );
}
