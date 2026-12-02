"use client";

import { useMemo } from "react";
import { createProjectCodeLookupOptions } from "@gr8books/frontend/products/books/data/financial-maintenance/project-maintenance/ProjectMaintenanceLookupData";
import { usePartyLookup } from "@gr8books/frontend/products/books/hooks/party-management/usePartyLookup";
import { useDisbursementTypeLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/disbursement-type/useDisbursementTypeLookup";
import { useResponsibilityCenterLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/project-maintenance/useProjectMaintenance";
import type { AdvancesToSuppliersFormValues } from "@gr8books/frontend/products/books/types/cash-disbursement/advances-to-suppliers/AdvancesToSuppliersTypes";
import type { PartyLookupOption } from "@gr8books/frontend/products/books/types/party-management/PartyLookupTypes";
import type { DisbursementTypeLookupOption } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeLookupTypes";
import type { ResponsibilityCenterLookupOption } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterLookupTypes";

export type AdvancesToSuppliersLookupValues = Pick<
  AdvancesToSuppliersFormValues,
  | "accountCode"
  | "accountTitle"
  | "disbursementType"
  | "disbursementTypeId"
  | "partyCode"
  | "partyName"
  | "projectCode"
  | "projectName"
  | "responsibilityCenter"
  | "responsibilityCenterCode"
>;

export function useAdvancesToSuppliersDetailsLookups(
  values: AdvancesToSuppliersLookupValues,
  partySearch = "",
  accountSearch = "",
  responsibilityCenterSearch = "",
) {
  const trimmedPartySearch = partySearch.trim();
  const trimmedAccountSearch = accountSearch.trim();
  const trimmedResponsibilityCenterSearch = responsibilityCenterSearch.trim();
  const partyQuery = usePartyLookup(
    {
      detail: "complete",
      ...(trimmedPartySearch ? { search: trimmedPartySearch } : {}),
    },
    { staleTime: trimmedPartySearch ? 0 : undefined },
  );
  const accountQuery = useDisbursementTypeLookup(
    trimmedAccountSearch ? { search: trimmedAccountSearch } : {},
    { staleTime: trimmedAccountSearch ? 0 : undefined },
  );
  const responsibilityCenterQuery = useResponsibilityCenterLookup(
    trimmedResponsibilityCenterSearch ? { search: trimmedResponsibilityCenterSearch } : {},
    { staleTime: trimmedResponsibilityCenterSearch ? 0 : undefined },
  );
  const projectQuery = useProjectMaintenanceLookup();

  const partyOptions = useMemo<PartyLookupOption[]>(() => {
    const options = [...(partyQuery.data ?? [])];
    if (
      values.partyCode &&
      !options.some((opt) => opt.value === values.partyCode || opt.label === values.partyCode)
    ) {
      options.unshift({
        partyId: values.partyCode,
        partyCode: values.partyCode,
        partyName: values.partyName || values.partyCode,
        name: values.partyName || values.partyCode,
        label: values.partyCode,
        value: values.partyCode,
        description: values.partyName,
      });
    }
    return options;
  }, [partyQuery.data, values.partyCode, values.partyName]);

  const accountOptions = useMemo<DisbursementTypeLookupOption[]>(() => {
    const options = [...(accountQuery.data ?? [])];
    if (values.disbursementType && !options.some((opt) => opt.value === values.disbursementType)) {
      options.unshift({
        id: values.disbursementTypeId ?? "",
        type: "DISBURSEMENT",
        defaultAccountName: values.disbursementType,
        accountCode: values.accountCode,
        accountTitle: values.accountTitle,
        name: values.disbursementType,
        label: values.accountCode,
        value: values.disbursementType,
      });
    }
    return options;
  }, [accountQuery.data, values.accountCode, values.accountTitle, values.disbursementType, values.disbursementTypeId]);

  const responsibilityCenterOptions = useMemo<ResponsibilityCenterLookupOption[]>(() => {
    const base = (responsibilityCenterQuery.data ?? []).filter(
      (opt) => !opt.name?.toLowerCase().includes("project"),
    );
    const options = [...base];
    if (
      values.responsibilityCenterCode &&
      !options.some(
        (opt) => opt.value === values.responsibilityCenterCode || opt.label === values.responsibilityCenterCode,
      )
    ) {
      options.unshift({
        centerId: values.responsibilityCenterCode,
        code: values.responsibilityCenterCode,
        name: values.responsibilityCenter || values.responsibilityCenterCode,
        label: values.responsibilityCenterCode,
        value: values.responsibilityCenterCode,
        description: "",
      });
    }
    return options;
  }, [responsibilityCenterQuery.data, values.responsibilityCenter, values.responsibilityCenterCode]);

  const projectOptions = useMemo(
    () =>
      createProjectCodeLookupOptions({
        currentProjectCode: values.projectCode,
        currentProjectName: values.projectName,
        options: projectQuery.data ?? [],
      }),
    [projectQuery.data, values.projectCode, values.projectName],
  );

  const isPartyLookupLoading = partyQuery.isLoading;
  const isAccountLookupLoading = accountQuery.isLoading;
  const isResponsibilityCenterLookupLoading = responsibilityCenterQuery.isLoading;
  const isProjectLookupLoading = projectQuery.isLoading;
  const isLookupLoading =
    isPartyLookupLoading || isAccountLookupLoading || isResponsibilityCenterLookupLoading || isProjectLookupLoading;

  return {
    accountOptions,
    handleAccountLookupOpen: () => {
      void accountQuery.refetch();
    },
    handlePartyLookupOpen: () => {
      void partyQuery.refetch();
    },
    handleProjectLookupOpen: () => {
      void projectQuery.refetch();
    },
    handleResponsibilityCenterLookupOpen: () => {
      void responsibilityCenterQuery.refetch();
    },
    isAccountLookupLoading,
    isLookupLoading,
    isPartyLookupLoading,
    isProjectLookupLoading,
    isResponsibilityCenterLookupLoading,
    partyOptions,
    projectOptions,
    responsibilityCenterOptions,
  };
}
