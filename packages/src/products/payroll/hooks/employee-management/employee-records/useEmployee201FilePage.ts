"use client";

import { useEffect, useState } from "react";
import { Employee201PreviewFiles } from "@gr8books/frontend/products/payroll/data/employee-management/employee-records/Employee201FileData";
import { readEmployee201Files } from "@gr8books/frontend/products/payroll/data/employee-management/employee-records/Employee201MaintenanceData";
import { getEffectiveEmployee201Record } from "@gr8books/frontend/products/payroll/data/employee-management/employee-records/Employee201FileViewData";
import type { Employee201Tab } from "@gr8books/frontend/products/payroll/types/employee-management/employee-records/Employee201FileTypes";

export function useEmployee201FilePage(id?: string) {
  const [files, setFiles] = useState(Employee201PreviewFiles);
  const [selectedId, setSelectedId] = useState(Employee201PreviewFiles[0]?.id ?? "");
  const [tab, setTab] = useState<Employee201Tab>("profile");
  const [search, setSearch] = useState("");
  const [asOfDate, setAsOfDate] = useState(() => new Date().toISOString().slice(0, 10));
  useEffect(() => {
    const available = readEmployee201Files();
    const requestedId = id ?? new URLSearchParams(window.location.search).get("employee");
    setFiles(available);
    if (requestedId && available.some((item) => item.id === requestedId)) setSelectedId(requestedId);
  }, [id]);

  const selected = id ? files.find((item) => item.id === id) ?? null : files.find((item) => item.id === selectedId) ?? files[0] ?? null;
  const currentAssignment = selected ? getEffectiveEmployee201Record(selected.records.assignments, asOfDate) : undefined;
  const normalizedSearch = search.trim().toLowerCase();
  const filteredFiles = files.filter((item) => {
    const identity = item.master.values;
    return `${identity.employeeId} ${identity.legacyEmployeeId ?? ""} ${identity.lastName} ${identity.firstName}`
      .toLowerCase()
      .includes(normalizedSearch);
  });

  function selectFile(id: string) {
    setSelectedId(id);
    setTab("profile");
  }

  return {
    files,
    filteredFiles,
    selected,
    selectedId,
    selectFile,
    tab,
    setTab,
    search,
    setSearch,
    asOfDate,
    setAsOfDate,
    currentAssignment,
  };
}
