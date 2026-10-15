"use client";

import { useMemo } from "react";
import { createProjectCodeLookupOptions } from "@/app/src/products/accounting/data/project-maintenance/ProjectMaintenanceLookupData";
import { usePartyLookup } from "@/app/src/products/accounting/hooks/party-management/usePartyLookup";
import { useResponsibilityCenterLookup } from "@/app/src/products/accounting/hooks/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import { useProjectMaintenanceLookup } from "@/app/src/products/accounting/hooks/project-maintenance/useProjectMaintenance";
import type { RevolvingFundFormValues } from "@/app/src/products/accounting/types/cash-disbursement/revolving-fund/RevolvingFundTypes";
import type { PartyLookupOption } from "@/app/src/products/accounting/types/party-management/PartyLookupTypes";
import type { ResponsibilityCenterLookupOption } from "@/app/src/products/accounting/types/financial-maintenance/responsibility-center/ResponsibilityCenterLookupTypes";

export type RevolvingFundLookupValues = Pick<
  RevolvingFundFormValues,
  | "partyCode"
  | "partyName"
  | "projectCode"
  | "projectName"
  | "responsibilityCenter"
  | "responsibilityCenterCode"
>;

export function useRevolvingFundDetailsLookups(
  values: RevolvingFundLookupValues,
  partySearch = "",
  responsibilityCenterSearch = "",
) {
  const trimmedPartySearch = partySearch.trim();
  const trimmedResponsibilityCenterSearch = responsibilityCenterSearch.trim();
  const partyQuery = usePartyLookup(
    {
      detail: "complete",
      ...(trimmedPartySearch ? { search: trimmedPartySearch } : {}),
    },
    { staleTime: trimmedPartySearch ? 0 : undefined },
  );
  const responsibilityCenterQuery = useResponsibilityCenterLookup(
    trimmedResponsibilityCenterSearch ? { search: trimmedResponsibilityCenterSearch } : {},
    { staleTime: trimmedResponsibilityCenterSearch ? 0 : undefined },
  );
  const projectQuery = useProjectMaintenanceLookup();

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
        description: "",
      });
    }
    return options;
  }, [partyQuery.data, values.partyCode, values.partyName]);

  const responsibilityCenterOptions = useMemo<ResponsibilityCenterLookupOption[]>(() => {
    const base = (responsibilityCenterQuery.data ?? []).filter((opt) => !opt.name?.toLowerCase().includes("project"));
    const options = [...base];
    if (
      values.responsibilityCenterCode &&
      !options.some((opt) => opt.value === values.responsibilityCenterCode || opt.label === values.responsibilityCenterCode)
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
      }).map((option) => ({
        ...option,
        projectId: (projectQuery.data ?? []).find((project) => (project.projectCode || project.projectName) === option.value)?.projectId,
      })),
    [projectQuery.data, values.projectCode, values.projectName],
  );

  return {
    handlePartyLookupOpen: () => {
      void partyQuery.refetch();
    },
    handleProjectLookupOpen: () => {
      void projectQuery.refetch();
    },
    handleResponsibilityCenterLookupOpen: () => {
      void responsibilityCenterQuery.refetch();
    },
    isPartyLookupLoading: partyQuery.isLoading,
    isProjectLookupLoading: projectQuery.isLoading,
    isResponsibilityCenterLookupLoading: responsibilityCenterQuery.isLoading,
    partyOptions,
    projectOptions,
    responsibilityCenterOptions,
  };
}
