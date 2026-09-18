import { useMemo, useState } from "react";
import { getPartyDisplayName } from "@/app/src/data/modules/party-management/PartyManagementData";
import { useResponsibilityCenterLookup } from "@/app/src/hooks/modules/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import { useVendorLookup } from "@/app/src/hooks/modules/party-management/usePartyLookup";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import { useDebounce } from "@/app/src/hooks/shared/useDebounce";
import type {
  PettyCashReplenishmentEntrySectionProps,
  PettyCashReplenishmentEntryTab,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import { PettyCashReplenishmentSummaryEntryView } from "@/app/src/constants/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { PettyCashReplenishmentDetailEntryTable } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentDetailEntryTable";
import { PettyCashReplenishmentEntryTabs } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentEntryTabs";

export function PettyCashReplenishmentEntrySection({
  canAddSupplierName,
  onOpenResponsibilityCenterDrawer,
  onOpenSupplierDrawer,
  page,
}: PettyCashReplenishmentEntrySectionProps) {
  const [entryView, setEntryView] = useState<PettyCashReplenishmentEntryTab>(
    PettyCashReplenishmentSummaryEntryView,
  );
  const [supplierSearch, setSupplierSearch] = useState("");
  const debouncedSupplierSearch = useDebounce(supplierSearch);
  const trimmedSupplierSearch = debouncedSupplierSearch.trim();

  const partyRecords = usePartyManagementStore((state) => state.records);
  const supplierLookupQuery = useVendorLookup(
    { detail: "complete", search: trimmedSupplierSearch || undefined },
    { staleTime: trimmedSupplierSearch ? 0 : undefined },
  );
  const responsibilityCenterQuery = useResponsibilityCenterLookup();

  const supplierOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = new Map<string, AppAdvancedDropdownOption>();

    (supplierLookupQuery.data ?? []).forEach((option) => {
      const code = option.partyCode || option.value || option.label;
      if (code) {
        options.set(code, {
          ...option,
          label: code,
          name: option.partyName || option.name || option.description || code,
          value: code,
        });
      }
    });

    partyRecords
      .filter((r) => r.partyTypes.includes("Vendor"))
      .forEach((r) => {
        if (!options.has(r.partyCodeNo)) {
          options.set(r.partyCodeNo, {
            label: r.partyCodeNo,
            name: getPartyDisplayName(r),
            value: r.partyCodeNo,
          });
        }
      });

    page.values.entries.forEach((entry) => {
      const supplierCode = entry.supplierCode?.trim();
      const supplierName = entry.supplierName?.trim() || entry.employee?.trim();
      const fallbackValue = supplierCode || supplierName;

      if (fallbackValue && !options.has(fallbackValue)) {
        options.set(fallbackValue, {
          label: supplierCode || fallbackValue,
          name: supplierName || fallbackValue,
          value: fallbackValue,
        });
      }
    });

    return Array.from(options.values());
  }, [page.values.entries, partyRecords, supplierLookupQuery.data]);

  const employeeOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = new Map<string, AppAdvancedDropdownOption>();

    partyRecords.forEach((r) => {
      options.set(r.partyCodeNo, {
        label: r.partyCodeNo,
        name: getPartyDisplayName(r),
        value: r.partyCodeNo,
      });
    });

    page.values.entries.forEach((entry) => {
      const empCode = entry.employeeCode?.trim();
      const empName = entry.employee?.trim() || entry.supplierName?.trim();
      const fallbackKey = empCode || empName;
      if (fallbackKey && !options.has(fallbackKey)) {
        options.set(fallbackKey, {
          label: empCode || fallbackKey,
          name: empName || fallbackKey,
          value: fallbackKey,
        });
      }
    });

    return Array.from(options.values());
  }, [page.values.entries, partyRecords]);

  const responsibilityCenterOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = new Map<string, AppAdvancedDropdownOption>();
    (responsibilityCenterQuery.data ?? []).forEach((rc) => {
      const code = rc.code || rc.value || rc.label;
      if (code) {
        options.set(code, {
          label: code,
          name: rc.name || rc.description || code,
          value: code,
        });
      }
    });

    page.values.entries.forEach((entry) => {
      const rcCode = entry.responsibilityCenterCode?.trim();
      const rcName = entry.responsibilityCenter?.trim() || entry.responsibilityCenterName?.trim();
      if (rcCode && !options.has(rcCode)) {
        options.set(rcCode, {
          label: rcCode,
          name: rcName || rcCode,
          value: rcCode,
        });
      }
    });

    return Array.from(options.values());
  }, [page.values.entries, responsibilityCenterQuery.data]);

  const title = (
    <PettyCashReplenishmentEntryTabs
      activeTab={entryView}
      onTabChange={setEntryView}
    />
  );

  return (
    <PettyCashReplenishmentDetailEntryTable
      canAddResponsibilityCenter={Boolean(onOpenResponsibilityCenterDrawer)}
      canAddSupplierName={canAddSupplierName}
      employeeOptions={employeeOptions}
      onOpenResponsibilityCenterDrawer={onOpenResponsibilityCenterDrawer}
      onOpenSupplierDrawer={onOpenSupplierDrawer}
      onResponsibilityCenterLookupOpen={() => {
        void responsibilityCenterQuery.refetch();
      }}
      onSupplierLookupOpen={() => {
        void supplierLookupQuery.refetch();
      }}
      onSupplierSearchChange={setSupplierSearch}
      page={page}
      responsibilityCenterOptions={responsibilityCenterOptions}
      supplierOptions={supplierOptions}
      title={title}
    />
  );
}
