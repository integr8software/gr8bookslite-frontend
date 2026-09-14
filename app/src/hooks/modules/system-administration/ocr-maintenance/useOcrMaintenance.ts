"use client";

import { useCallback, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import type {
  OcrMaintenanceFormValues,
  OcrMaintenanceStatistics,
  OcrModuleConfigRecord,
} from "@/app/src/types/modules/system-administration/ocr-maintenance/OcrMaintenanceTypes";
import {
  calculateOcrStatistics,
  loadOcrRecordsFromStorage,
  saveOcrRecordsToStorage,
} from "@/app/src/data/modules/system-administration/ocr-maintenance/OcrMaintenanceData";
import { getInitialSeedOcrConfigs } from "@/app/src/data/modules/system-administration/ocr-maintenance/OcrMaintenanceMockData";

export function useOcrMaintenance() {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId) ?? 1;
  const activeCompanyName = useAppStore((state) => state.activeCompanyName) ?? "Active Company";

  const [prevCompanyId, setPrevCompanyId] = useState(activeCompanyId);
  const [records, setRecords] = useState<OcrModuleConfigRecord[]>(() =>
    loadOcrRecordsFromStorage(activeCompanyId),
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(() =>
    new Date().toISOString(),
  );
  const isLoading = false;

  // Adjust state during render when activeCompanyId changes (company switching)
  if (prevCompanyId !== activeCompanyId) {
    setPrevCompanyId(activeCompanyId);
    setRecords(loadOcrRecordsFromStorage(activeCompanyId));
    setLastSyncedAt(new Date().toISOString());
  }

  const commitRecords = useCallback(
    (newRecords: OcrModuleConfigRecord[]) => {
      setRecords(newRecords);
      saveOcrRecordsToStorage(activeCompanyId, newRecords);
      setLastSyncedAt(new Date().toISOString());
    },
    [activeCompanyId],
  );

  const refreshRecords = useCallback(async (): Promise<void> => {
    setIsRefreshing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 400));
      const latest = loadOcrRecordsFromStorage(activeCompanyId);
      setRecords(latest);
      setLastSyncedAt(new Date().toISOString());
      toast.success("OCR configurations refreshed.");
    } finally {
      setIsRefreshing(false);
    }
  }, [activeCompanyId]);

  const createConfig = useCallback(
    async (values: OcrMaintenanceFormValues): Promise<OcrModuleConfigRecord> => {
      const now = new Date().toISOString();
      const newRecord: OcrModuleConfigRecord = {
        id: `ocr-cfg-${Date.now()}`,
        companyId: activeCompanyId,
        ...values,
        createdAt: now,
        updatedAt: now,
        updatedBy: "Administrator",
      };

      const next = [newRecord, ...records];
      commitRecords(next);
      toast.success(`OCR configuration for ${values.moduleName} created successfully.`);
      return newRecord;
    },
    [activeCompanyId, commitRecords, records],
  );

  const updateConfig = useCallback(
    async (
      id: string,
      values: OcrMaintenanceFormValues,
    ): Promise<OcrModuleConfigRecord> => {
      const now = new Date().toISOString();
      const existing = records.find((r) => r.id === id);
      if (!existing) {
        throw new Error("Configuration record not found");
      }

      const updated: OcrModuleConfigRecord = {
        ...existing,
        ...values,
        updatedAt: now,
        updatedBy: "Administrator",
      };

      const next = records.map((r) => (r.id === id ? updated : r));
      commitRecords(next);
      toast.success(`OCR configuration for ${values.moduleName} updated successfully.`);
      return updated;
    },
    [commitRecords, records],
  );

  const toggleStatus = useCallback(
    async (id: string): Promise<void> => {
      const target = records.find((r) => r.id === id);
      if (!target) return;

      const nextStatus = target.status === "Active" ? "Inactive" : "Active";
      const now = new Date().toISOString();
      const updated: OcrModuleConfigRecord = {
        ...target,
        status: nextStatus,
        updatedAt: now,
        updatedBy: "Administrator",
      };

      const next = records.map((r) => (r.id === id ? updated : r));
      commitRecords(next);

      toast.success(
        nextStatus === "Active"
          ? `${target.moduleName} OCR configuration activated.`
          : `${target.moduleName} OCR configuration deactivated.`,
      );
    },
    [commitRecords, records],
  );

  const deleteConfig = useCallback(
    async (id: string): Promise<void> => {
      const target = records.find((r) => r.id === id);
      if (!target) return;

      const next = records.filter((r) => r.id !== id);
      commitRecords(next);
      toast.success(`OCR configuration for ${target.moduleName} removed.`);
    },
    [commitRecords, records],
  );

  const resetToDefaults = useCallback(() => {
    const defaults = getInitialSeedOcrConfigs(activeCompanyId);
    commitRecords(defaults);
    toast.success("OCR configurations reset to system defaults.");
  }, [activeCompanyId, commitRecords]);

  const statistics: OcrMaintenanceStatistics = useMemo(
    () => calculateOcrStatistics(records),
    [records],
  );

  return {
    records,
    activeCompanyId,
    activeCompanyName,
    isLoading,
    isRefreshing,
    lastSyncedAt,
    refreshRecords,
    statistics,
    createConfig,
    updateConfig,
    toggleStatus,
    deleteConfig,
    resetToDefaults,
  };
}
