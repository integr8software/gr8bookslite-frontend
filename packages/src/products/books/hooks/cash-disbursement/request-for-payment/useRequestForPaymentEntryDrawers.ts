import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getRequestForPaymentLineSupplierAutoFill } from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentLineTaxData";
import { useDisbursementLineLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursement/petty-cash-voucher/useDisbursementLineLookups";
import { DisbursementTypeQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/disbursement-type/DisbursementTypeQueryKeys";
import { PartyManagementQueryKeys } from "@gr8books/frontend/products/books/services/party-management/PartyManagementQueryKeys";
import type { RequestForPaymentActionPageState } from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import type { DisbursementType } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeTypes";
import type { ResponsibilityCenter } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";

/** "Add ..." drawers opened from a Payment Request Items row (supplier, disbursement type, responsibility center). */
export function useRequestForPaymentEntryDrawers(page: RequestForPaymentActionPageState) {
  const queryClient = useQueryClient();
  const [pendingSupplierItemId, setPendingSupplierItemId] = useState<string | null>(null);
  const [pendingDisbursementTypeItemId, setPendingDisbursementTypeItemId] = useState<string | null>(null);
  const [pendingResponsibilityCenterItemId, setPendingResponsibilityCenterItemId] = useState<string | null>(null);
  // Same lookups as the item table (cached queries), so a created vendor gets the same tax defaults.
  const lookups = useDisbursementLineLookups({ items: page.values.items });

  function handleCreateSupplier(record: PartyInformationRecord) {
    void queryClient.invalidateQueries({ queryKey: PartyManagementQueryKeys.all() });
    if (pendingSupplierItemId) {
      // A vendor created from the row fills VAT Type, EWT Code and EWT Treatment like a picked one.
      const currentItem = page.values.items.find((item) => item.id === pendingSupplierItemId);
      page.updateItem(
        pendingSupplierItemId,
        getRequestForPaymentLineSupplierAutoFill(record, currentItem, {
          responsibilityCenters: lookups.responsibilityCenterOptions,
          vatOptions: lookups.vatOptions,
          ewtOptions: lookups.ewtOptions,
          taxCodes: lookups.taxCodes,
        }),
      );
    }
    setPendingSupplierItemId(null);
  }

  function handleCreateDisbursementType(record?: DisbursementType) {
    void queryClient.invalidateQueries({ queryKey: DisbursementTypeQueryKeys.all() });
    const name = record?.disbursementTypeName ?? "";
    if (pendingDisbursementTypeItemId && name) {
      const account = record?.generatedAccounts?.find((generated) => generated.role === "EXPENSE") ?? record?.generatedAccounts?.[0];
      page.updateItem(pendingDisbursementTypeItemId, {
        disbursementType: name,
        disbursementTypeId: String(record?.id ?? ""),
        accountCode: account?.accountCode ?? "",
        accountTitle: account?.accountTitle ?? "",
      });
    }
    setPendingDisbursementTypeItemId(null);
  }

  function handleCreateResponsibilityCenter(center: ResponsibilityCenter) {
    if (pendingResponsibilityCenterItemId) {
      page.updateItem(pendingResponsibilityCenterItemId, {
        responsibilityCenterCode: center.code,
        responsibilityCenterName: center.name,
      });
    }
    setPendingResponsibilityCenterItemId(null);
  }

  return {
    closeDisbursementTypeDrawer: () => setPendingDisbursementTypeItemId(null),
    closeResponsibilityCenterDrawer: () => setPendingResponsibilityCenterItemId(null),
    closeSupplierDrawer: () => setPendingSupplierItemId(null),
    handleCreateDisbursementType,
    handleCreateResponsibilityCenter,
    handleCreateSupplier,
    isDisbursementTypeDrawerOpen: pendingDisbursementTypeItemId !== null,
    isResponsibilityCenterDrawerOpen: pendingResponsibilityCenterItemId !== null,
    isSupplierDrawerOpen: pendingSupplierItemId !== null,
    openDisbursementTypeDrawer: setPendingDisbursementTypeItemId,
    openResponsibilityCenterDrawer: setPendingResponsibilityCenterItemId,
    openSupplierDrawer: setPendingSupplierItemId,
  };
}
