"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import { ModuleSettingsQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsQueryKeys";
import {
  fetchCashAdvanceSettingsLayers,
  resetCashAdvanceBranchSettings,
  saveCashAdvanceSettings,
} from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceSettingsApi";
import { validateCashAdvanceSettings } from "@gr8books/frontend/products/books/validations/cash-disbursements/cash-advance/CashAdvanceSettingsValidation";
import { CashAdvanceSettingLabels } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceSettingsConstants";
import type { CashAdvanceSettings } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceSettingsTypes";

/**
 * Cash Advance Settings form state for one scope (company default or a branch). Shared by the
 * central Module Settings page and the Cash Advance settings route.
 */
export function useCashAdvanceSettings(branchUnitId: number | null, enabled = true) {
  const queryClient = useQueryClient();
  const companyId = useAppStore((state) => state.activeCompanyId);
  const queryKey = CashAdvanceQueryKeys.settings(companyId, branchUnitId);
  const layersQuery = useQuery({ queryKey, queryFn: () => fetchCashAdvanceSettingsLayers(branchUnitId), enabled });
  const [draft, setDraft] = useState<CashAdvanceSettings | null>(null);

  // Reset the editable copy whenever the saved values for this scope change.
  useEffect(() => {
    setDraft(layersQuery.data ? { ...layersQuery.data.effective } : null);
  }, [layersQuery.data]);

  async function refreshDependents() {
    // Transaction forms read effective settings through these keys.
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ModuleSettingsQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all }),
    ]);
  }

  const saveMutation = useMutation({
    mutationFn: (settings: CashAdvanceSettings) => saveCashAdvanceSettings(settings, branchUnitId),
    onSuccess: async (layers) => {
      queryClient.setQueryData(queryKey, layers);
      await refreshDependents();
      toast.success("Cash Advance settings saved.");
    },
    onError: (error) => toast.error(getApiErrorMessage(error, "Could not save Cash Advance settings.")),
  });

  const resetBranchMutation = useMutation({
    mutationFn: () => resetCashAdvanceBranchSettings(branchUnitId!),
    onSuccess: async (layers) => {
      queryClient.setQueryData(queryKey, layers);
      await refreshDependents();
      toast.success("Branch settings now follow the company values.");
    },
    onError: (error) => toast.error(getApiErrorMessage(error, "Could not reset branch settings.")),
  });

  const layers = layersQuery.data ?? null;
  const dirty = Boolean(draft && layers && JSON.stringify(draft) !== JSON.stringify(layers.effective));
  const overriddenSettings = useMemo(
    () =>
      (layers?.sources ?? [])
        .filter((source) => source.source === "BRANCH")
        .map((source) => CashAdvanceSettingLabels[source.key] ?? source.key),
    [layers],
  );

  function update<Key extends keyof CashAdvanceSettings>(key: Key, value: CashAdvanceSettings[Key]) {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  }

  function save() {
    if (!draft) return;
    const message = validateCashAdvanceSettings(draft);
    if (message) {
      toast.error(message);
      return;
    }
    saveMutation.mutate(draft);
  }

  /** Company scope: load system defaults into the form (saved only on Save). Branch scope: follow the company again. */
  function resetToDefaults() {
    if (!layers) return;
    if (branchUnitId) resetBranchMutation.mutate();
    else setDraft({ ...layers.defaults });
  }

  return {
    layers,
    draft,
    dirty,
    overriddenSettings,
    isLoading: layersQuery.isPending && enabled,
    error: layersQuery.error ? getApiErrorMessage(layersQuery.error, "Could not load Cash Advance settings.") : "",
    isSaving: saveMutation.isPending || resetBranchMutation.isPending,
    update,
    save,
    resetToDefaults,
  };
}
