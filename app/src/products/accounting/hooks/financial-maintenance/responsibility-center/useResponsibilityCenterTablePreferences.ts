"use client";

import {
  ResponsibilityCenterDefaultColumnOrder,
  ResponsibilityCenterDefaultColumnVisibility,
  ResponsibilityCenterDefaultSorting,
  ResponsibilityCenterTablePreferencesModuleKey,
  ResponsibilityCenterTablePreferencesStorageKey,
} from "@/app/src/products/accounting/constants/financial-maintenance/responsibility-center/ResponsibilityCenterConstants";
import { useTablePreferences } from "@/app/src/shared/hooks/table-preferences/useTablePreferences";
import type { ResponsibilityCenterTablePreferencesState } from "@/app/src/products/accounting/types/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";

export function useResponsibilityCenterTablePreferences(): ResponsibilityCenterTablePreferencesState {
  return useTablePreferences({
    defaultColumnOrder: ResponsibilityCenterDefaultColumnOrder,
    defaultColumnVisibility: ResponsibilityCenterDefaultColumnVisibility,
    defaultSorting: ResponsibilityCenterDefaultSorting,
    moduleKey: ResponsibilityCenterTablePreferencesModuleKey,
    storageKey: ResponsibilityCenterTablePreferencesStorageKey,
  });
}
