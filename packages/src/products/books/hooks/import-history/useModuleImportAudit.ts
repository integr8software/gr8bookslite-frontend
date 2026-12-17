import { useState } from "react";
import toast from "react-hot-toast";
import { importRecordLabel } from "@gr8books/frontend/products/books/data/import-history/ModuleImportHistoryData";
import { recordModuleImportHistory, type ModuleImportKey } from "@gr8books/frontend/products/books/services/import-history/ModuleImportHistoryApi";

export function useModuleImportAudit(moduleKey: ModuleImportKey) {
  const [fileName, updateFileName] = useState("Manual entry or paste");

  function setFileName(name: string) {
    updateFileName((current) => {
      if (name === "Manual entry or paste" || current === "Manual entry or paste") return name;
      return [...new Set([...current.split(", "), name])].join(", ").slice(0, 255);
    });
  }

  async function record(input: {
    mode: "all-rows" | "all-valid" | "selected-valid";
    rows: unknown[];
    importedCount: number;
    failureReason?: string;
  }) {
    if (!input.rows.length) return;
    try {
      await recordModuleImportHistory(moduleKey, {
        fileName,
        mode: input.mode,
        attemptedCount: input.rows.length,
        records: input.rows.slice(0, input.importedCount).map(importRecordLabel),
        failureReason: input.failureReason,
      });
      updateFileName("Manual entry or paste");
    } catch (error) {
      toast.error(error instanceof Error ? `Upload history could not be saved: ${error.message}` : "Upload history could not be saved.");
    }
  }

  return { record, setFileName };
}
