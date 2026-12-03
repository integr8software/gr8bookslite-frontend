"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useOcrMaintenance } from "@gr8books/frontend/products/books/hooks/system-administration/ocr-maintenance/useOcrMaintenance";
import {
  OcrMaintenanceHref,
  SupportedOcrModules,
} from "@gr8books/frontend/products/books/constants/system-administration/ocr-maintenance/OcrMaintenanceConstants";
import {
  DefaultOcrFormValues,
  createFormValuesFromRecord,
  getDefaultFieldRulesForModule,
} from "@gr8books/frontend/products/books/data/system-administration/ocr-maintenance/OcrMaintenanceData";
import { validateOcrMaintenanceForm } from "@gr8books/frontend/products/books/validations/system-administration/ocr-maintenance/OcrMaintenanceValidation";
import type {
  OcrFieldRule,
  OcrMaintenanceActionMode,
  OcrMaintenanceFormErrors,
  OcrMaintenanceFormValues,
  OcrModuleConfigRecord,
} from "@gr8books/frontend/products/books/types/system-administration/ocr-maintenance/OcrMaintenanceTypes";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function useOcrMaintenanceFormPage({
  mode,
  recordId: propRecordId,
}: {
  mode: OcrMaintenanceActionMode;
  recordId?: string;
}) {
  const router = useRouter();
  const routeParams = useParams<{ recordId?: string }>();
  const recordId = propRecordId || routeParams?.recordId;

  const {
    records,
    activeCompanyId,
    activeCompanyName,
    isLoading: isStoreLoading,
    createConfig,
    updateConfig,
  } = useOcrMaintenance();

  const existingRecord = useMemo<OcrModuleConfigRecord | undefined>(() => {
    if (!recordId) return undefined;
    return records.find((r) => r.id === recordId);
  }, [records, recordId]);

  const [values, setValues] = useState<OcrMaintenanceFormValues>(() => {
    if (existingRecord) {
      return createFormValuesFromRecord(existingRecord);
    }
    return DefaultOcrFormValues;
  });

  const [initialSnapshot, setInitialSnapshot] = useState<string>(() =>
    JSON.stringify(values),
  );

  const [errors, setErrors] = useState<OcrMaintenanceFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync existingRecord if arrived after mount
  useEffect(() => {
    if (existingRecord && mode !== "add") {
      const formVals = createFormValuesFromRecord(existingRecord);
      setValues(formVals);
      setInitialSnapshot(JSON.stringify(formVals));
    }
  }, [existingRecord, mode]);

  const isDirty = useMemo(() => {
    return JSON.stringify(values) !== initialSnapshot;
  }, [values, initialSnapshot]);

  const updateField = useCallback(
    <K extends keyof OcrMaintenanceFormValues>(
      field: K,
      val: OcrMaintenanceFormValues[K],
    ) => {
      setValues((prev) => {
        const next = { ...prev, [field]: val };
        if (field === "status") {
          next.ocrEnabled = val === "Active";
        }
        return next;
      });
      setErrors((prev) => {
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      });
    },
    [],
  );

  const handleModuleChange = useCallback((moduleCode: string) => {
    const selectedMod = SupportedOcrModules.find((m) => m.moduleCode === moduleCode);
    if (!selectedMod) return;

    setValues((prev) => ({
      ...prev,
      moduleCode: selectedMod.moduleCode,
      moduleName: selectedMod.moduleName,
      documentType: selectedMod.defaultDocumentType,
      category: selectedMod.category,
      fieldRules: getDefaultFieldRulesForModule(selectedMod.moduleCode),
    }));

    setErrors((prev) => {
      const next = { ...prev };
      delete next.moduleCode;
      delete next.documentType;
      delete next.category;
      delete next.fieldRules;
      return next;
    });
  }, []);

  const updateFieldRule = useCallback(
    (fieldRuleId: string, patch: Partial<OcrFieldRule>) => {
      setValues((prev) => ({
        ...prev,
        fieldRules: prev.fieldRules.map((rule) =>
          rule.id === fieldRuleId ? { ...rule, ...patch } : rule,
        ),
      }));
      setErrors((prev) => {
        if (!prev.fieldRules) return prev;
        const next = { ...prev };
        delete next.fieldRules;
        return next;
      });
    },
    [],
  );

  const toggleAllFieldExtraction = useCallback((enable: boolean) => {
    setValues((prev) => ({
      ...prev,
      fieldRules: prev.fieldRules.map((rule) => ({
        ...rule,
        extractionEnabled: enable,
      })),
    }));
  }, []);

  const handleDefaultConfidenceChange = useCallback(
    (newThreshold: number, syncAllFields = true) => {
      setValues((prev) => ({
        ...prev,
        defaultConfidenceThreshold: newThreshold,
        fieldRules: syncAllFields
          ? prev.fieldRules.map((rule) => ({
              ...rule,
              confidenceThreshold: newThreshold,
            }))
          : prev.fieldRules,
      }));
      setErrors((prev) => {
        if (!prev.defaultConfidenceThreshold) return prev;
        const next = { ...prev };
        delete next.defaultConfidenceThreshold;
        return next;
      });
    },
    [],
  );

  const applyDefaultThresholdToAllFields = useCallback(
    (customThreshold?: number) => {
      let thresholdToUse = 0;
      setValues((prev) => {
        thresholdToUse =
          typeof customThreshold === "number"
            ? customThreshold
            : prev.defaultConfidenceThreshold;

        return {
          ...prev,
          defaultConfidenceThreshold: thresholdToUse,
          fieldRules: prev.fieldRules.map((rule) => ({
            ...rule,
            confidenceThreshold: thresholdToUse,
          })),
        };
      });
      toast.success(
        `Applied ${thresholdToUse || customThreshold || values.defaultConfidenceThreshold}% confidence threshold to all fields.`,
      );
    },
    [values.defaultConfidenceThreshold],
  );

  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (mode === "view") return;

      const validation = validateOcrMaintenanceForm(values, records, recordId);
      if (!validation.isValid) {
        setErrors(validation.errors);
        return;
      }

      setIsSubmitting(true);
      try {
        if (mode === "add") {
          await createConfig(values);
        } else if (mode === "edit" && recordId) {
          await updateConfig(recordId, values);
        }
        router.push(OcrMaintenanceHref);
      } catch (err) {
        setErrors((prev) => ({
          ...prev,
          general: getApiErrorMessage(err, "Failed to save configuration."),
        }));
      } finally {
        setIsSubmitting(false);
      }
    },
    [mode, values, records, recordId, createConfig, updateConfig, router],
  );

  const handleCancel = useCallback(() => {
    router.push(OcrMaintenanceHref);
  }, [router]);

  const isMissing = mode !== "add" && !isStoreLoading && !existingRecord;

  return {
    mode,
    values,
    errors,
    isDirty,
    isSubmitting,
    isStoreLoading,
    isMissing,
    activeCompanyId,
    activeCompanyName,
    updateField,
    handleModuleChange,
    updateFieldRule,
    toggleAllFieldExtraction,
    handleDefaultConfidenceChange,
    applyDefaultThresholdToAllFields,
    handleSubmit,
    handleCancel,
  };
}
