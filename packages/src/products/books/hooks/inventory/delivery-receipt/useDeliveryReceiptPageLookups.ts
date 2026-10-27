import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { PartyInformationActiveStatus } from "@gr8books/frontend/products/books/constants/party-management/PartyManagementConstants";
import { WarehouseStatusOptions } from "@gr8books/frontend/products/books/constants/warehouse-management/warehouses/WarehouseConstants";
import { TermsMaintenanceStatuses } from "@gr8books/frontend/products/books/constants/financial-maintenance/terms-maintenance/TermsMaintenanceConstants";
import { UnitOfMeasurementActiveStatus } from "@gr8books/frontend/products/books/constants/item-management/unit-of-measurement/UnitOfMeasurementConstants";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { createProjectNameLookupOptions } from "@gr8books/frontend/products/books/data/project-maintenance/ProjectMaintenanceLookupData";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/project-maintenance/useProjectMaintenance";
import { useResponsibilityCenterLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import { useTermsMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/terms-maintenance/useTermsMaintenance";
import { useWarehousesStore } from "@gr8books/frontend/products/books/hooks/warehouse-management/warehouses/useWarehouses";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useTaxDefinitionOptions } from "@gr8books/frontend/shared/hooks/tax/useTaxDefinitionOptions";
import { useTaxes } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";
import { fetchUnitsOfMeasurement } from "@gr8books/frontend/products/books/services/item-management/unit-of-measurement/UnitOfMeasurementApi";
import { UnitOfMeasurementQueryKeys } from "@gr8books/frontend/products/books/services/item-management/unit-of-measurement/UnitOfMeasurementQueryKeys";
import type { DeliveryReceiptFormValues } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export function useDeliveryReceiptPageLookups(values: DeliveryReceiptFormValues) {
  const parties = usePartyManagementStore((state) => state.records);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const { warehouses } = useWarehousesStore();
  const { terms } = useTermsMaintenanceStore();
  const responsibilityCentersQuery = useResponsibilityCenterLookup();
  const unitsQuery = useQuery({
    enabled: activeCompanyId !== null,
    queryKey: UnitOfMeasurementQueryKeys.list(),
    queryFn: fetchUnitsOfMeasurement,
    retry: false,
  });
  const taxDefinitionOptions = useTaxDefinitionOptions({ transactionScope: "SALE" });
  const taxCodesQuery = useTaxes();
  const projectOptionsQuery = useProjectMaintenanceLookup();

  const partyOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = parties
      .filter((party) => party.status === PartyInformationActiveStatus && party.partyCodeNo.trim())
      .map((party) => ({
        label: party.partyCodeNo,
        name: getPartyDisplayName(party),
        selectedDetails: party.partyCodeNo,
        value: party.partyCodeNo,
      }));

    const code = values.vceCode.trim();
    const name = values.vceName.trim();
    if (name && !options.some((option) => option.value === (code || name))) {
      options.unshift({ label: code, name, selectedDetails: code, value: code || name });
    }

    return options;
  }, [parties, values.vceCode, values.vceName]);

  const projectOptions = useMemo(
    () =>
      createProjectNameLookupOptions({
        currentProjectCode: values.projectRef,
        currentProjectName: values.projectName,
        options: projectOptionsQuery.data ?? [],
      }),
    [projectOptionsQuery.data, values.projectName, values.projectRef],
  );
  const warehouseOptions = useMemo<AppAdvancedDropdownOption[]>(
    () => [
      { name: "--Select Warehouse--", value: "" },
      ...warehouses
        .filter((warehouse) => warehouse.status === WarehouseStatusOptions[0])
        .map((warehouse) => ({ name: warehouse.name, value: warehouse.name, label: warehouse.code })),
    ],
    [warehouses],
  );
  const termOptions = useMemo<AppAdvancedDropdownOption[]>(
    () => [
      { name: "--Select Terms--", value: "" },
      ...terms.filter((term) => term.status === TermsMaintenanceStatuses.Active).map((term) => ({ name: term.name, value: term.name })),
    ],
    [terms],
  );
  const responsibilityCenterOptions = useMemo<AppAdvancedDropdownOption[]>(
    () =>
      (responsibilityCentersQuery.data ?? []).map((center) => ({
        name: center.name,
        label: center.code,
        value: center.code,
        selectedDetails: center.code,
      })),
    [responsibilityCentersQuery.data],
  );
  const uomOptions = useMemo<AppAdvancedDropdownOption[]>(
    () =>
      (unitsQuery.data?.records ?? [])
        .filter((unit) => unit.status === UnitOfMeasurementActiveStatus)
        .map((unit) => ({ name: unit.symbol, value: unit.symbol, label: unit.name })),
    [unitsQuery.data?.records],
  );
  const vatTypeOptions = useMemo<AppAdvancedDropdownOption[]>(
    () => taxDefinitionOptions.options.map((option) => ({ ...option, value: option.value })),
    [taxDefinitionOptions.options],
  );
  const atcCodeOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const uniqueCodes = new Map<string, AppAdvancedDropdownOption>();
    for (const tax of taxCodesQuery.data ?? []) {
      const code = tax.officialAtcCode?.trim() || "";
      if (code && !uniqueCodes.has(code)) {
        uniqueCodes.set(code, { name: tax.taxDescription || code, label: code, value: code });
      }
    }
    return [...uniqueCodes.values()];
  }, [taxCodesQuery.data]);

  return {
    parties,
    partyOptions,
    projectRecords: projectOptionsQuery.data ?? [],
    projectOptions,
    warehouseOptions,
    termOptions,
    responsibilityCenterOptions,
    uomOptions,
    vatTypeOptions,
    atcCodeOptions,
    hasNoActiveUnits: unitsQuery.isFetched && !unitsQuery.isError && uomOptions.length === 0,
  };
}
