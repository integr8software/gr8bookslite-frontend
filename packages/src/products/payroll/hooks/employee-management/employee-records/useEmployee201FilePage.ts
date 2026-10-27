"use client";

import { useState } from "react";
import { Employee201PreviewFiles } from "@gr8books/frontend/products/payroll/data/employee-management/employee-records/Employee201FileData";
import type { Employee201Tab } from "@gr8books/frontend/products/payroll/types/employee-management/employee-records/Employee201FileTypes";

export function useEmployee201FilePage() {
  const [selectedId, setSelectedId] = useState(Employee201PreviewFiles[0]?.id ?? "");
  const [tab, setTab] = useState<Employee201Tab>("profile");
  const selected = Employee201PreviewFiles.find((item) => item.id === selectedId) ?? Employee201PreviewFiles[0] ?? null;

  function selectFile(id: string) {
    setSelectedId(id);
    setTab("profile");
  }

  return { files: Employee201PreviewFiles, selected, selectedId, selectFile, tab, setTab };
}
