"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import type {
  OcrMaintenanceFormValues,
  OcrMaintenanceStatistics,
  OcrModuleConfigRecord,
} from "@gr8books/frontend/products/books/types/system-administration/ocr-maintenance/OcrMaintenanceTypes";
import { calculateOcrStatistics } from "@gr8books/frontend/products/books/data/system-administration/ocr-maintenance/OcrMaintenanceData";
import {
  CreateOcrMaintenanceRecord,
  DeleteOcrMaintenanceRecord,
  GetOcrMaintenanceRecords,
  ResetOcrMaintenanceDefaults,
  UpdateOcrMaintenanceRecord,
  UpdateOcrMaintenanceStatus,
} from "@gr8books/frontend/products/books/services/system-administration/ocr-maintenance/OcrMaintenanceApi";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function useOcrMaintenance() {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId) ?? 1;
  const activeCompanyName = useAppStore((state) => state.activeCompanyName) ?? "Active Company";

  const [records, setRecords] = useState<OcrModuleConfigRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(() =>
    new Date().toISOString(),
  );

  // Fetch when mounted and whenever activeCompanyId changes
  useEffect(() => {
    let isMounted = true;

    void GetOcrMaintenanceRecords()
      .then((data) => {
        if (!isMounted) return;
        setRecords(data);
        setLastSyncedAt(new Date().toISOString());
      })
      .catch((error: unknown) => {
        if (!isMounted) return;
        console.error("Failed to load OCR configurations:", error);
        toast.error("Failed to load OCR configurations from server.");
      })
      .finally(() => {
        if (!isMounted) return;
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [activeCompanyId]);

  const refreshRecords = useCallback(async (): Promise<void> => {
    setIsRefreshing(true);
    try {
      const data = await GetOcrMaintenanceRecords();
      setRecords(data);
      setLastSyncedAt(new Date().toISOString());
      toast.success("OCR configurations refreshed.");
    } catch (error: unknown) {
      console.error("Failed to refresh OCR configurations:", error);
      toast.error(getApiErrorMessage(error, "Failed to refresh OCR configurations."));
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const createConfig = useCallback(
    async (values: OcrMaintenanceFormValues): Promise<OcrModuleConfigRecord> => {
      try {
        const created = await CreateOcrMaintenanceRecord(values);
        setRecords((prev) => [created, ...prev.filter((r) => r.id !== created.id)]);
        setLastSyncedAt(new Date().toISOString());
        toast.success(`OCR configuration for ${values.moduleName} created successfully.`);
        return created;
      } catch (error: unknown) {
        const message =
          error instanceof Error
            ? error.message
            : `Failed to create OCR configuration for ${values.moduleName}.`;
        toast.error(message);
        throw error;
      }
    },
    [],
  );

  const updateConfig = useCallback(
    async (
      id: string,
      values: OcrMaintenanceFormValues,
    ): Promise<OcrModuleConfigRecord> => {
      try {
        const updated = await UpdateOcrMaintenanceRecord(id, values);
        setRecords((prev) => prev.map((r) => (r.id === id ? updated : r)));
        setLastSyncedAt(new Date().toISOString());
        toast.success(`OCR configuration for ${values.moduleName} updated successfully.`);
        return updated;
      } catch (error: unknown) {
        const message =
          error instanceof Error
            ? error.message
            : `Failed to update OCR configuration for ${values.moduleName}.`;
        toast.error(message);
        throw error;
      }
    },
    [],
  );

  const toggleStatus = useCallback(
    async (id: string): Promise<void> => {
      const target = records.find((r) => r.id === id);
      if (!target) return;

      const nextStatus = target.status === "Active" ? "Inactive" : "Active";
      try {
        const updated = await UpdateOcrMaintenanceStatus(id, nextStatus);
        setRecords((prev) => prev.map((r) => (r.id === id ? updated : r)));
        setLastSyncedAt(new Date().toISOString());
        toast.success(
          nextStatus === "Active"
            ? `${target.moduleName} OCR configuration activated.`
            : `${target.moduleName} OCR configuration deactivated.`,
        );
      } catch (error: unknown) {
        const message =
          error instanceof Error
            ? error.message
            : `Failed to update status for ${target.moduleName}.`;
        toast.error(message);
      }
    },
    [records],
  );

  const deleteConfig = useCallback(
    async (id: string): Promise<void> => {
      const target = records.find((r) => r.id === id);
      if (!target) return;

      try {
        await DeleteOcrMaintenanceRecord(id);
        setRecords((prev) => prev.filter((r) => r.id !== id));
        setLastSyncedAt(new Date().toISOString());
        toast.success(`OCR configuration for ${target.moduleName} removed.`);
      } catch (error: unknown) {
        const message =
          error instanceof Error
            ? error.message
            : `Failed to remove OCR configuration for ${target.moduleName}.`;
        toast.error(message);
      }
    },
    [records],
  );

  const resetToDefaults = useCallback(async () => {
    try {
      const defaults = await ResetOcrMaintenanceDefaults();
      setRecords(defaults);
      setLastSyncedAt(new Date().toISOString());
      toast.success("OCR configurations reset to system defaults.");
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to reset OCR configurations to system defaults.";
      toast.error(message);
    }
  }, []);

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
