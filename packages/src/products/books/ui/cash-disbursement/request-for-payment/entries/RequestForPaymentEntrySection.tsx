import { useState } from "react";
import { useDisbursementLineLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursement/petty-cash-voucher/useDisbursementLineLookups";
import type { RequestForPaymentEntrySectionProps } from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import { RequestForPaymentDetailEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/request-for-payment/entries/RequestForPaymentDetailEntryTable";

export function RequestForPaymentEntrySection({
  canAddDisbursementType,
  canAddResponsibilityCenter,
  canAddSupplier,
  onOpenDisbursementTypeDrawer,
  onOpenResponsibilityCenterDrawer,
  onOpenSupplierDrawer,
  page,
}: RequestForPaymentEntrySectionProps) {
  const [disbursementTypeSearch, setDisbursementTypeSearch] = useState("");
  const [responsibilityCenterSearch, setResponsibilityCenterSearch] = useState("");
  const [supplierSearch, setSupplierSearch] = useState("");
  const lookups = useDisbursementLineLookups({
    disbursementTypeSearch,
    items: page.values.items,
    responsibilityCenterSearch,
    supplierSearch,
  });

  return (
    <RequestForPaymentDetailEntryTable
      page={page}
      canAddDisbursementType={canAddDisbursementType}
      canAddResponsibilityCenter={canAddResponsibilityCenter}
      canAddSupplier={canAddSupplier}
      disbursementTypeOptions={lookups.disbursementTypeOptions}
      ewtOptions={lookups.ewtOptions}
      responsibilityCenterOptions={lookups.responsibilityCenterOptions}
      supplierOptions={lookups.supplierOptions}
      taxCodes={lookups.taxCodes}
      vatOptions={lookups.vatOptions}
      onDisbursementTypeLookupOpen={lookups.handleDisbursementTypeLookupOpen}
      onDisbursementTypeSearchChange={setDisbursementTypeSearch}
      onOpenDisbursementTypeDrawer={onOpenDisbursementTypeDrawer}
      onOpenResponsibilityCenterDrawer={onOpenResponsibilityCenterDrawer}
      onOpenSupplierDrawer={onOpenSupplierDrawer}
      onResponsibilityCenterLookupOpen={lookups.handleResponsibilityCenterLookupOpen}
      onResponsibilityCenterSearchChange={setResponsibilityCenterSearch}
      onSupplierLookupOpen={lookups.handleSupplierLookupOpen}
      onSupplierSearchChange={setSupplierSearch}
      onTaxLookupOpen={lookups.handleTaxLookupOpen}
    />
  );
}
