"use client";

import { useMemo } from "react";
import { getPettyCashVoucherPartyResponsibilityCenter } from "@gr8books/frontend/products/books/data/cash-disbursement/petty-cash-voucher/PettyCashVoucherData";
import { createProjectCodeLookupOptions } from "@gr8books/frontend/products/books/data/financial-maintenance/project-maintenance/ProjectMaintenanceLookupData";
import { usePartyLookup } from "@gr8books/frontend/products/books/hooks/party-management/usePartyLookup";
import { useResponsibilityCenterLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/project-maintenance/useProjectMaintenance";
import type {
  PettyCashVoucherDetailsLookupsOptions,
  PettyCashVoucherLookupValues,
} from "@gr8books/frontend/products/books/types/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import type { PartyLookupOption } from "@gr8books/frontend/products/books/types/party-management/PartyLookupTypes";
import type { ResponsibilityCenterLookupOption } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterLookupTypes";

export function usePettyCashVoucherDetailsLookups({
  canAddPartyName,
  canAddProjectName,
  canAddResponsibilityCenter,
  isReadonly,
  onOpenPartyDrawer,
  onOpenProjectDrawer,
  onOpenResponsibilityCenterDrawer,
  partySearch,
  projectSearch,
  responsibilityCenterSearch,
  updateField,
  values,
}: PettyCashVoucherDetailsLookupsOptions) {
  // Normalize search text before querying or filtering lookup options.
  const trimmedPartySearch = partySearch.trim();
  const trimmedResponsibilityCenterSearch = responsibilityCenterSearch.trim();
  const trimmedProjectSearch = projectSearch.trim();

  // Load lookup sources for the form fields.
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

  const projectOptions = useMemo(() => {
    const search = trimmedProjectSearch.toLowerCase();
    return createProjectCodeLookupOptions({
      currentProjectCode: values.projectCode,
      currentProjectName: values.projectName,
      options: projectQuery.data ?? [],
    })
      .map((option) => ({
        ...option,
        projectId: (projectQuery.data ?? []).find((project) => (project.projectCode || project.projectName) === option.value)?.projectId,
      }))
      .filter(
        (option) =>
          !search ||
          [option.label, option.name, option.value].some((value) =>
            String(value ?? "")
              .toLowerCase()
              .includes(search),
          ),
      );
  }, [projectQuery.data, trimmedProjectSearch, values.projectCode, values.projectName]);

  // Provide field-specific loading, add, change, and refetch handlers.
  function handlePartyLoading() {
    return partyQuery.isLoading ? "Loading Requestor Name options..." : "No Requestor Name options found.";
  }

  function handleResponsibilityCenterLoading() {
    return responsibilityCenterQuery.isLoading ? "Loading Responsibility Center options..." : "No Responsibility Center options found.";
  }

  function handleProjectLoading() {
    return projectQuery.isLoading ? "Loading Project Name options..." : "No Project Name options found.";
  }

  function handlePartyAddAction() {
    return !isReadonly && canAddPartyName ? { label: "Add Requestor Name", onClick: onOpenPartyDrawer } : undefined;
  }

  function handleResponsibilityCenterAddAction() {
    return !isReadonly && canAddResponsibilityCenter
      ? { label: "Add Responsibility Center", onClick: onOpenResponsibilityCenterDrawer }
      : undefined;
  }

  function handleProjectAddAction() {
    return !isReadonly && canAddProjectName ? { label: "Add Project Name", onClick: onOpenProjectDrawer } : undefined;
  }

  function handlePartyChange(value: string | string[]) {
    const code = String(value);
    const selectedParty = partyOptions.find((option) => option.value === code || option.label === code);
    const responsibilityCenter = getPettyCashVoucherPartyResponsibilityCenter(selectedParty, responsibilityCenterOptions);

    updateField("partyCode", code);
    updateField("partyName", selectedParty?.name ?? "");
    if (!selectedParty) {
      updateField("responsibilityCenterCode", "");
      updateField("responsibilityCenter", "");
      return;
    }
    if (responsibilityCenter.responsibilityCenterCode || responsibilityCenter.responsibilityCenter) {
      updateField("responsibilityCenterCode", responsibilityCenter.responsibilityCenterCode);
      updateField("responsibilityCenter", responsibilityCenter.responsibilityCenter);
    } else {
      updateField("responsibilityCenterCode", "");
      updateField("responsibilityCenter", "");
    }
  }

  function handleResponsibilityCenterChange(code: string, name: string) {
    updateField("responsibilityCenterCode", code);
    updateField("responsibilityCenter", name);
  }

  function handleProjectChange(code: string, name: string) {
    updateField("projectCode", code);
    updateField("projectName", name);
    updateField("projectId", String(projectOptions.find((option) => option.value === code)?.projectId ?? ""));
  }

  return {
    handlePartyAddAction,
    handlePartyChange,
    handlePartyLoading,
    handlePartyLookupOpen: () => {
      void partyQuery.refetch();
    },
    handleProjectLookupOpen: () => {
      void projectQuery.refetch();
    },
    handleProjectAddAction,
    handleProjectChange,
    handleProjectLoading,
    handleResponsibilityCenterAddAction,
    handleResponsibilityCenterChange,
    handleResponsibilityCenterLoading,
    handleResponsibilityCenterLookupOpen: () => {
      void responsibilityCenterQuery.refetch();
    },
    partyOptions,
    projectOptions,
    responsibilityCenterOptions,
  };
}
