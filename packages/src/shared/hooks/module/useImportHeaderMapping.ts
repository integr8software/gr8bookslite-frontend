"use client";

import { useEffect, useState } from "react";
import {
  createImportHeaderSource,
  mapImportSourceToCsv,
  readImportHeaderFile,
  setImportSourceHeader,
  suggestImportHeaderMapping,
  type ImportHeaderSource,
} from "@gr8books/frontend/shared/data/imports/ImportHeaderMappingData";
import type { ImportHeaderAliases } from "@gr8books/frontend/shared/data/imports/ImportHeaderMappingCore";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import { parseClipboardRows } from "@gr8books/frontend/shared/utils/clipboard.util";

export type ImportHeaderMappingOptions = {
  moduleKey: string;
  fields: readonly string[];
  requiredFields?: readonly string[];
  aliases?: ImportHeaderAliases;
  isOpen: boolean;
  startInPreview?: boolean;
  onMappedFile: (file: File, originalFileName: string) => Promise<void> | void;
  onBackToMapping?: () => void;
};

type SavedMapping = { headers: string[]; mapping: (string | null)[]; name: string };
const normalize = (value: string) => value.normalize("NFKC").trim().toLowerCase();
const EmptyImportHeaderAliases: ImportHeaderAliases = {};

export function useImportHeaderMapping({
  moduleKey,
  fields,
  requiredFields = [],
  aliases = EmptyImportHeaderAliases,
  isOpen,
  startInPreview = false,
  onMappedFile,
  onBackToMapping,
}: ImportHeaderMappingOptions) {
  const [source, setSource] = useState<ImportHeaderSource | null>(null);
  const [lastSource, setLastSource] = useState<ImportHeaderSource | null>(null);
  const [isMapping, setIsMapping] = useState(!startInPreview);
  const [pasteText, setPasteTextState] = useState("");
  const [hasHeader, setHasHeader] = useState(true);
  const [savedMappings, setSavedMappings] = useState<SavedMapping[]>([]);
  const [mappingName, setMappingName] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const storageKey = `gr8books:import-header-mappings:${moduleKey}`;

  useEffect(() => {
    setSource((current) => {
      if (!current) return current;
      const suggested = current.hasHeader
        ? suggestImportHeaderMapping(current.headers, fields, aliases)
        : current.headers.map((_, index) => fields[index] ?? null);
      const retained = current.mapping.map((field) => field && fields.includes(field) ? field : null);
      const used = new Set(retained.filter((field): field is string => field !== null));
      return {
        ...current,
        mapping: retained.map((field, index) => {
          const suggestion = suggested[index];
          if (field || !suggestion || used.has(suggestion)) return field;
          used.add(suggestion);
          return suggestion;
        }),
      };
    });
  }, [fields, aliases]);

  useEffect(() => {
    if (!isOpen) {
      setSource(null);
      setLastSource(null);
      setIsMapping(true);
      setPasteTextState("");
      setHasHeader(true);
      setError("");
      setNotice("");
      return;
    }
    try {
      const value: unknown = JSON.parse(window.localStorage.getItem(storageKey) || "[]");
      setSavedMappings(
        Array.isArray(value)
          ? (value.filter(
              (item) => item && typeof item.name === "string" && Array.isArray(item.headers) && Array.isArray(item.mapping),
            ) as SavedMapping[])
          : [],
      );
    } catch {
      setSavedMappings([]);
    }
  }, [isOpen, storageKey]);

  async function openFile(file?: File) {
    if (!file || isBusy) return;
    setIsBusy(true);
    setError("");
    setNotice("");
    try {
      const parsed = await readImportHeaderFile(file, fields, aliases);
      setSource(parsed);
      setLastSource(null);
      setPasteTextState(parsed.originalRows.map((row) => row.join("\t")).join("\n"));
      setHasHeader(true);
      setIsMapping(true);
      setNotice("Review the column mapping, then validate and preview the rows.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not read the file.");
    } finally {
      setIsBusy(false);
    }
  }

  function setPasteText(value: string) {
    setIsMapping(true);
    setPasteTextState(value);
    setLastSource(null);
    setError("");
    setNotice("");
    if (!value.trim()) {
      setSource(null);
      return;
    }
    try {
      const next = createImportHeaderSource("Pasted spreadsheet", parseClipboardRows(value), fields, aliases);
      const adjusted = hasHeader ? next : setImportSourceHeader(next, false, fields, aliases);
      setSource((current) =>
        current &&
        current.headers.length === adjusted.headers.length &&
        current.headers.every((header, index) => header === adjusted.headers[index]) &&
        current.hasHeader === adjusted.hasHeader
          ? { ...adjusted, mapping: current.mapping }
          : adjusted,
      );
    } catch (cause) {
      setSource(null);
      setError(cause instanceof Error ? cause.message : "Could not read pasted rows.");
    }
  }

  function setHeader(hasHeader: boolean) {
    setHasHeader(hasHeader);
    setSource((current) => (current ? setImportSourceHeader(current, hasHeader, fields, aliases) : null));
    setError("");
  }

  function setField(index: number, field: string | null) {
    setSource((current) =>
      current
        ? {
            ...current,
            mapping: current.mapping.map((mapped, column) => (column === index ? field : field && mapped === field ? null : mapped)),
          }
        : null,
    );
    setError("");
  }

  async function suggestWithAssistant() {
    if (!source?.hasHeader || isBusy) return;
    setIsBusy(true);
    setError("");
    try {
      const response = await ApiClient.post<{ assistance: "ai" | "rules"; mapping: (string | null)[] }>(
        "/maintenance/import-history/master-data/analyze",
        {
          moduleKey,
          headers: source.headers,
          fields,
        },
      );
      if (response.data.mapping.length !== source.headers.length) throw new Error("Invalid mapping response.");
      const used = new Set(source.mapping.filter((field): field is string => field !== null));
      const mapping = source.mapping.map((field, index) => {
        if (field) return field;
        const suggestion = response.data.mapping[index];
        if (!suggestion || !fields.includes(suggestion) || used.has(suggestion)) return null;
        used.add(suggestion);
        return suggestion;
      });
      setSource({ ...source, mapping });
      setNotice(
        response.data.assistance === "ai"
          ? "AI assistant suggested mappings from header names. Review them before importing."
          : "Known header names were matched. Review them before importing.",
      );
    } catch {
      setNotice("Assistant unavailable. Review the suggested or manual mappings before importing.");
    } finally {
      setIsBusy(false);
    }
  }

  function saveMapping() {
    if (!source || !mappingName.trim()) return;
    const saved = { headers: source.headers, mapping: source.mapping, name: mappingName.trim() };
    const next = [saved, ...savedMappings.filter((item) => item.name !== saved.name)].slice(0, 20);
    window.localStorage.setItem(storageKey, JSON.stringify(next));
    setSavedMappings(next);
    setMappingName("");
    setNotice("Mapping saved for this import module.");
  }

  function applySavedMapping(name: string) {
    const saved = savedMappings.find((item) => item.name === name);
    if (!source || !saved) return;
    const used = new Set<string>();
    setSource({
      ...source,
      mapping: source.headers.map((header) => {
        const index = saved.headers.findIndex((value) => normalize(value) === normalize(header));
        const field = saved.mapping[index];
        if (!field || !fields.includes(field) || used.has(field)) return null;
        used.add(field);
        return field;
      }),
    });
  }

  async function validateAndPreview() {
    if (!source || isBusy) return;
    const missingRequiredFields = requiredFields.filter((field) => !source.mapping.includes(field));
    if (missingRequiredFields.length) {
      setError(`Map required fields: ${missingRequiredFields.join(", ")}.`);
      return;
    }
    setIsBusy(true);
    setError("");
    try {
      const csv = mapImportSourceToCsv(source, fields);
      const name = source.fileName.replace(/\.[^.]+$/, "") + ".csv";
      await onMappedFile(new File([csv], name, { type: "text/csv" }), source.fileName);
      setLastSource(source);
      setSource(null);
      setIsMapping(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not validate the mapped rows.");
    } finally {
      setIsBusy(false);
    }
  }

  function backToMapping() {
    if (!lastSource || isBusy) return;
    onBackToMapping?.();
    setSource(lastSource);
    setIsMapping(true);
  }

  function reset() {
    setSource(null);
    setLastSource(null);
    setPasteTextState("");
    setHasHeader(true);
    setError("");
    setNotice("");
    setIsMapping(true);
  }

  return {
    source,
    canGoBack: Boolean(lastSource) && !isMapping,
    backToMapping,
    reset,
    isMapping,
    pasteText,
    hasHeader,
    fields,
    requiredFields,
    error,
    notice,
    isBusy,
    mappingName,
    savedMappings,
    setMappingName,
    openFile,
    setPasteText,
    setHeader,
    setField,
    suggestWithAssistant,
    saveMapping,
    applySavedMapping,
    validateAndPreview,
    dismiss: () => setSource(null),
  };
}
