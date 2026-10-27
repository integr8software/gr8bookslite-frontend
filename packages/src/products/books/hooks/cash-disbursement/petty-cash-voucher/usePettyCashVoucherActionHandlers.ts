import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import {
  getPettyCashVoucherPartyResponsibilityCenter,
  getPettyCashVoucherSupplierAutoFill,
} from "@gr8books/frontend/products/books/data/cash-disbursement/petty-cash-voucher/PettyCashVoucherData";
import { DisbursementTypeQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/disbursement-type/DisbursementTypeQueryKeys";
import { PartyManagementQueryKeys } from "@gr8books/frontend/products/books/services/party-management/PartyManagementQueryKeys";
import type { PettyCashVoucherActionHandlersParams } from "@gr8books/frontend/products/books/types/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import type { DisbursementType } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeTypes";
import type { ResponsibilityCenter } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";

export function usePettyCashVoucherActionHandlers({
  ewtOptions,
  page,
  responsibilityCenters,
  taxCodes,
  vatOptions,
}: PettyCashVoucherActionHandlersParams) {
  const queryClient = useQueryClient();
  const [isDisbursementTypeDrawerOpen, setIsDisbursementTypeDrawerOpen] = useState(false);
  const [pendingDisbursementTypeItemId, setPendingDisbursementTypeItemId] = useState<string | null>(null);
  const [isPartyDrawerOpen, setIsPartyDrawerOpen] = useState(false);
  const [isSupplierDrawerOpen, setIsSupplierDrawerOpen] = useState(false);
  const [pendingSupplierItemId, setPendingSupplierItemId] = useState<string | null>(null);
  const [isEntryResponsibilityCenterDrawerOpen, setIsEntryResponsibilityCenterDrawerOpen] = useState(false);
  const [pendingResponsibilityCenterItemId, setPendingResponsibilityCenterItemId] = useState<string | null>(null);

  function handleOpenDisbursementTypeDrawer(rowId: string) {
    setPendingDisbursementTypeItemId(rowId);
    setIsDisbursementTypeDrawerOpen(true);
  }

  function handleCreateDisbursementType(record?: DisbursementType) {
    void queryClient.invalidateQueries({ queryKey: DisbursementTypeQueryKeys.all() });
    if (pendingDisbursementTypeItemId) {
      const name =
        record?.disbursementTypeName ||
        (record as unknown as { defaultAccountName?: string })?.defaultAccountName ||
        (record as unknown as { name?: string })?.name ||
        "";
      if (name) {
        const disbursementAccount = record?.generatedAccounts?.find((account) => account.role === "EXPENSE") ?? record?.generatedAccounts?.[0];
        const accountCode = disbursementAccount?.accountCode || (record as unknown as { accountCode?: string })?.accountCode || "";
        const accountTitle = disbursementAccount?.accountTitle || (record as unknown as { accountTitle?: string })?.accountTitle || "";

        page.updateItem(pendingDisbursementTypeItemId, {
          disbursementType: name,
          disbursementTypeId: String(record?.id ?? ""),
          type: name,
          accountCode,
          accountTitle,
        });
      }
    }
    closeDisbursementTypeDrawer();
  }

  function closeDisbursementTypeDrawer() {
    setPendingDisbursementTypeItemId(null);
    setIsDisbursementTypeDrawerOpen(false);
  }

  function handleOpenPartyDrawer() {
    setIsPartyDrawerOpen(true);
  }

  function handleCreateParty(record: PartyInformationRecord) {
    const center = getPettyCashVoucherPartyResponsibilityCenter(record, responsibilityCenters);
    page.updateField("partyCode", record.partyCodeNo);
    page.updateField("partyName", getPartyDisplayName(record));
    page.updateField("responsibilityCenterCode", center.responsibilityCenterCode);
    page.updateField("responsibilityCenter", center.responsibilityCenter);
    setIsPartyDrawerOpen(false);
  }

  function handleOpenSupplierDrawer(rowId: string) {
    setPendingSupplierItemId(rowId);
    setIsSupplierDrawerOpen(true);
  }

  function handleCreateSupplier(record: PartyInformationRecord) {
    void queryClient.invalidateQueries({ queryKey: PartyManagementQueryKeys.all() });
    if (pendingSupplierItemId) {
      const currentItem = page.values.items.find((item) => item.id === pendingSupplierItemId);
      const autoFill = getPettyCashVoucherSupplierAutoFill(record, currentItem, {
        responsibilityCenters,
        vatOptions,
        ewtOptions,
        taxCodes,
      });
      page.updateItem(pendingSupplierItemId, autoFill);
    }
    closeSupplierDrawer();
  }

  function closeSupplierDrawer() {
    setPendingSupplierItemId(null);
    setIsSupplierDrawerOpen(false);
  }

  function handleOpenEntryResponsibilityCenterDrawer(rowId: string) {
    setPendingResponsibilityCenterItemId(rowId);
    setIsEntryResponsibilityCenterDrawerOpen(true);
  }

  function handleCreateEntryResponsibilityCenter(center: ResponsibilityCenter) {
    if (pendingResponsibilityCenterItemId) {
      page.updateItem(pendingResponsibilityCenterItemId, {
        responsibilityCenterCode: center.code,
        responsibilityCenterName: center.name,
      });
    }
    closeEntryResponsibilityCenterDrawer();
  }

  function closeEntryResponsibilityCenterDrawer() {
    setPendingResponsibilityCenterItemId(null);
    setIsEntryResponsibilityCenterDrawerOpen(false);
  }

  return {
    closeDisbursementTypeDrawer,
    closeEntryResponsibilityCenterDrawer,
    closePartyDrawer: () => setIsPartyDrawerOpen(false),
    closeSupplierDrawer,
    handleCreateDisbursementType,
    handleCreateEntryResponsibilityCenter,
    handleCreateParty,
    handleCreateSupplier,
    handleOpenDisbursementTypeDrawer,
    handleOpenEntryResponsibilityCenterDrawer,
    handleOpenPartyDrawer,
    handleOpenSupplierDrawer,
    isDisbursementTypeDrawerOpen,
    isEntryResponsibilityCenterDrawerOpen,
    isPartyDrawerOpen,
    isSupplierDrawerOpen,
  };
}
