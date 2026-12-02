"use client";

import { useMemo } from "react";
import { usePartyLookup } from "@gr8books/frontend/products/books/hooks/party-management/usePartyLookup";
import { useResponsibilityCenterLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/project-maintenance/useProjectMaintenance";
import { createProjectCodeLookupOptions } from "@gr8books/frontend/products/books/data/financial-maintenance/project-maintenance/ProjectMaintenanceLookupData";
import type { RevolvingFundReplenishmentFormValues } from "@gr8books/frontend/products/books/types/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import type { PartyLookupOption } from "@gr8books/frontend/products/books/types/party-management/PartyLookupTypes";

export type RevolvingFundReplenishmentLookupValues = Pick<
  RevolvingFundReplenishmentFormValues,
  "partyCode" | "partyName" | "projectCode" | "projectName" | "responsibilityCenter" | "responsibilityCenterCode"
>;

export function useRevolvingFundReplenishmentDetailsLookups(
  values: RevolvingFundReplenishmentLookupValues,
  search: string = "",
) {
  const trimmedSearch = search.trim();
  const partyQuery = usePartyLookup(
    { detail: "complete", search: trimmedSearch || undefined },
    { staleTime: trimmedSearch ? 0 : undefined },
  );
  const projectQuery = useProjectMaintenanceLookup();
  const responsibilityCenterQuery = useResponsibilityCenterLookup();

  const partyOptions = useMemo<PartyLookupOption[]>(() => {
    const options = [...(partyQuery.data ?? [])];
    if (values.partyCode && !options.some((opt) => opt.value === values.partyCode || opt.label === values.partyCode)) {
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

  const projectOptions = useMemo(
    () => createProjectCodeLookupOptions({
      currentProjectCode: values.projectCode,
      currentProjectName: values.projectName,
      options: projectQuery.data ?? [],
    }).map((option) => ({
      ...option,
      projectId: (projectQuery.data ?? []).find((project) => (project.projectCode || project.projectName) === option.value)?.projectId,
    })),
    [projectQuery.data, values.projectCode, values.projectName],
  );

  const responsibilityCenterOptions = useMemo(() => {
    const options = [...(responsibilityCenterQuery.data ?? [])];
    if (values.responsibilityCenterCode && !options.some((option) => option.code === values.responsibilityCenterCode)) {
      options.unshift({
        centerId: values.responsibilityCenterCode,
        code: values.responsibilityCenterCode,
        name: values.responsibilityCenter || values.responsibilityCenterCode,
        label: values.responsibilityCenterCode,
        value: values.responsibilityCenterCode,
      });
    }
    return options;
  }, [responsibilityCenterQuery.data, values.responsibilityCenter, values.responsibilityCenterCode]);

  return {
    handlePartyLookupOpen: () => {
      void partyQuery.refetch();
    },
    isPartyLookupLoading: partyQuery.isLoading,
    partyOptions,
    projectOptions,
    responsibilityCenterOptions,
    isResponsibilityCenterLookupLoading: responsibilityCenterQuery.isLoading,
    handleResponsibilityCenterLookupOpen: () => { void responsibilityCenterQuery.refetch(); },
    isProjectLookupLoading: projectQuery.isLoading,
    handleProjectLookupOpen: () => { void projectQuery.refetch(); },
  };
}
