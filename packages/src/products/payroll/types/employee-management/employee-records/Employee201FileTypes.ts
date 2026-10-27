export type Employee201Tab = "profile" | "employment" | "payroll" | "timekeeping" | "background" | "lifecycle";

export type Employee201SectionId =
  | "addresses"
  | "contacts"
  | "identifiers"
  | "assignments"
  | "compensation"
  | "payments"
  | "ledgers"
  | "schedules"
  | "leaveCredits"
  | "rfidMappings"
  | "education"
  | "family"
  | "previousEmployment"
  | "achievements"
  | "lifecycle"
  | "audit";

export type Employee201Field = {
  key: string;
  label: string;
  sensitive?: boolean;
};

export type Employee201Section = {
  id: Employee201SectionId;
  title: string;
  description: string;
  tab: Employee201Tab;
  fields: Employee201Field[];
};

export type Employee201Record = {
  id: string;
  effectiveFrom?: string;
  effectiveTo?: string;
  status?: string;
  values: Record<string, string>;
};

export type Employee201File = {
  id: string;
  master: Employee201Record;
  records: Record<Employee201SectionId, Employee201Record[]>;
  notApplicable: Employee201SectionId[];
};
