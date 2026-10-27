"use client";

import { useMemo } from "react";
import { createProjectNameLookupOptions } from "@gr8books/frontend/products/books/data/project-maintenance/ProjectMaintenanceLookupData";
import { usePartyLookup } from "@gr8books/frontend/products/books/hooks/party-management/usePartyLookup";
import { useResponsibilityCenterLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/project-maintenance/useProjectMaintenance";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/payment-type/usePaymentType";
import { createDisbursementVoucherPaymentTypeRecords } from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherData";
import type { PaymentTypeRecord as AppPaymentTypeRecord } from "@gr8books/frontend/products/books/types/financial-maintenance/payment-type/PaymentTypeTypes";
import type {
  DisbursementVoucherLookupValues,
  DisbursementVoucherPartyDropdownOption,
} from "@gr8books/frontend/products/books/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export function useDisbursementVoucherDetailsLookups(
  values: DisbursementVoucherLookupValues = {},
  partySearch = "",
) {
  const normalizedPartySearch = partySearch.trim();
  const partyQuery = usePartyLookup(
    {
      detail: "complete",
      ...(normalizedPartySearch ? { search: normalizedPartySearch } : {}),
    },
    normalizedPartySearch ? { staleTime: 0 } : undefined,
  );
  const rcQuery = useResponsibilityCenterLookup();
  const projectQuery = useProjectMaintenanceLookup();
  const paymentTypeStore = usePaymentTypeStore();

  const partyOptions = useMemo<DisbursementVoucherPartyDropdownOption[]>(() => {
    const list: DisbursementVoucherPartyDropdownOption[] = (partyQuery.data ?? []).map((party) => ({
      label: party.partyCode || party.label,
      name: party.partyName || party.name,
      value: party.partyCode || party.value,
      description: party.description,
      defaultPurchaseInputVatTaxSourceKey: party.defaultPurchaseInputVatTaxSourceKey,
      defaultPurchaseEwtTaxSourceKey: party.defaultPurchaseEwtTaxSourceKey,
      defaultSalesOutputVatTaxSourceKey: party.defaultSalesOutputVatTaxSourceKey,
      defaultSalesCwtTaxSourceKey: party.defaultSalesCwtTaxSourceKey,
      defaultPaymentTypeId: party.defaultPaymentTypeId,
      defaultPaymentTypeName: party.defaultPaymentTypeName,
      defaultBank: party.defaultBank,
      defaultBankAccountNo: party.defaultBankAccountNo,
    }));

    if (values.partyCode && !list.some((opt) => opt.value === values.partyCode)) {
      list.unshift({
        label: values.partyCode,
        name: values.partyName || values.partyCode,
        value: values.partyCode,
      });
    }

    return list;
  }, [partyQuery.data, values.partyCode, values.partyName]);

  const projectOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    return createProjectNameLookupOptions({
      currentProjectCode: values.projectCode || values.costCenter,
      currentProjectName: values.projectName,
      options: projectQuery.data ?? [],
    });
  }, [projectQuery.data, values.costCenter, values.projectCode, values.projectName]);

  const responsibilityCenterOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    return (rcQuery.data ?? [])
      .filter((rc) => !rc.typeName?.toLowerCase().includes("project") && !rc.name?.toLowerCase().includes("project"))
      .map((rc) => ({
        label: rc.code,
        name: rc.name,
        value: rc.name,
        description: rc.typeName || rc.classificationName || "",
        selectedDetails: rc.code,
      }));
  }, [rcQuery.data]);

  const paymentTypeRecords = useMemo(
    () => createDisbursementVoucherPaymentTypeRecords(paymentTypeStore.paymentTypes),
    [paymentTypeStore.paymentTypes],
  );

  const paymentTypeOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    return createVoucherPaymentTypeOptions({
      currentPaymentType: values.paymentMethod,
      paymentTypeRecords: paymentTypeStore.paymentTypes,
    });
  }, [paymentTypeStore.paymentTypes, values.paymentMethod]);

  return {
    handlePartyLookupOpen: () => {
      void partyQuery.refetch();
    },
    handlePaymentTypeLookupOpen: () => {
      paymentTypeStore.refreshPaymentTypes();
    },
    handleProjectLookupOpen: () => {
      void projectQuery.refetch();
    },
    handleResponsibilityCenterLookupOpen: () => {
      void rcQuery.refetch();
    },
    isPartyLookupLoading: partyQuery.isLoading,
    isPaymentTypeLookupLoading: paymentTypeStore.isLoading,
    isProjectLookupLoading: projectQuery.isLoading,
    isResponsibilityCenterLookupLoading: rcQuery.isLoading,
    partyOptions,
    paymentTypeOptions,
    paymentTypeRecords,
    projectOptions,
    responsibilityCenterOptions,
  };
}

export function createVoucherPaymentTypeOptions({
  currentPaymentType,
  paymentTypeRecords,
}: {
  currentPaymentType?: string;
  paymentTypeRecords: AppPaymentTypeRecord[];
}): AppAdvancedDropdownOption[] {
  const options: AppAdvancedDropdownOption[] = paymentTypeRecords
    .filter(
      (record) =>
        record.status === "Active" &&
        (record.type === "Bank Transfer" || record.type === "Check" || record.type === "Debit Memo"),
    )
    .map((record) => ({
      label: record.type,
      name: record.paymentType,
      value: record.paymentType,
    }));

  const trimmedCurrent = (currentPaymentType ?? "").trim();
  if (
    trimmedCurrent &&
    !options.some(
      (opt) =>
        opt.value.toLowerCase() === trimmedCurrent.toLowerCase() ||
        opt.name.toLowerCase() === trimmedCurrent.toLowerCase(),
    )
  ) {
    options.unshift({
      label: trimmedCurrent,
      name: trimmedCurrent,
      value: trimmedCurrent,
    });
  }

  return options;
}
