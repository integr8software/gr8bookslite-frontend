"use client";

import {
  ResponsibilityCenterDefaultColumnOrder,
  ResponsibilityCenterDefaultColumnVisibility,
  ResponsibilityCenterDefaultSorting,
  ResponsibilityCenterTablePreferencesModuleKey,
  ResponsibilityCenterTablePreferencesStorageKey,
} from "@gr8books/frontend/products/books/constants/financial-setup/responsibility-centers/ResponsibilityCenterConstants";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import type { ResponsibilityCenterTablePreferencesState } from "@gr8books/frontend/products/books/types/financial-setup/responsibility-centers/ResponsibilityCenterTypes";

export function useResponsibilityCenterTablePreferences(): ResponsibilityCenterTablePreferencesState {
  return useTablePreferences({
    defaultColumnOrder: ResponsibilityCenterDefaultColumnOrder,
    defaultColumnVisibility: ResponsibilityCenterDefaultColumnVisibility,
    defaultSorting: ResponsibilityCenterDefaultSorting,
    moduleKey: ResponsibilityCenterTablePreferencesModuleKey,
    storageKey: ResponsibilityCenterTablePreferencesStorageKey,
  });
}
