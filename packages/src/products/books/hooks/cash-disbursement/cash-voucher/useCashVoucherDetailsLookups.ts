"use client";

import { useMemo } from "react";
import { createProjectNameLookupOptions } from "@gr8books/frontend/products/books/data/project-maintenance/ProjectMaintenanceLookupData";
import { usePartyLookup } from "@gr8books/frontend/products/books/hooks/party-management/usePartyLookup";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/project-maintenance/useProjectMaintenance";
import type { CashVoucherDetailsFormProps } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-voucher/CashVoucherTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export type CashVoucherLookupValues = {
  costCenter?: string;
  partyCode?: string;
  partyName?: string;
  projectCode?: string;
  projectName?: string;
};

export function useCashVoucherDetailsLookups(
  values: CashVoucherLookupValues | CashVoucherDetailsFormProps["values"] = {},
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
  const projectQuery = useProjectMaintenanceLookup();

  const partyOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const list: AppAdvancedDropdownOption[] = (partyQuery.data ?? []).map((party) => ({
      label: party.partyCode || party.label,
      name: party.partyName || party.name,
      value: party.partyCode || party.value,
      description: party.description,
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

  return {
    handlePartyLookupOpen: () => {
      void partyQuery.refetch();
    },
    handleProjectLookupOpen: () => {
      void projectQuery.refetch();
    },
    isPartyLookupLoading: partyQuery.isLoading,
    isProjectLookupLoading: projectQuery.isLoading,
    partyOptions,
    projectOptions,
  };
}
