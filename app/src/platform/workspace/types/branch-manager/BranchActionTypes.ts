import type { BranchManagementFormValues } from "@/app/src/products/books/data/system-administration/branch-management/BranchManagementData";

export type BranchActionMode = "add" | "edit" | "view";

export type BranchFormErrors = Partial<
  Record<keyof BranchManagementFormValues, string>
>;
