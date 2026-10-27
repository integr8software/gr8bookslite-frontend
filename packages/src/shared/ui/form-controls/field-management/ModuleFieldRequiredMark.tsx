"use client";

import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { useModuleFieldManagement } from "@gr8books/frontend/shared/hooks/field-management/useModuleFieldManagement";
import { getModuleCodeFromPathname } from "@gr8books/frontend/shared/data/field-management/ModuleFieldRouteData";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";

type ModuleFieldRequiredMarkProps = {
  className?: string;
  fallbackRequired?: boolean;
  label: string;
  leadingSpace?: boolean;
};

export function ModuleFieldRequiredMark({
  className = "ml-1 text-coralpink",
  fallbackRequired = false,
  label,
  leadingSpace = false,
}: ModuleFieldRequiredMarkProps) {
  const pathname = usePathname();
  const moduleCode = useMemo(() => getModuleCodeFromPathname(pathname), [pathname]);
  const { isFieldRequired } = useModuleFieldManagement(moduleCode);
  const isRequired = moduleCode ? isFieldRequired(label, fallbackRequired) : fallbackRequired;

  if (!isRequired) return null;

  return <span className={joinClasses(className)}>{leadingSpace ? " " : null}*</span>;
}
