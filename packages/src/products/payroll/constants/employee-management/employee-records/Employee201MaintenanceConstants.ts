import type { Employee201SectionId } from "@gr8books/frontend/products/payroll/types/employee-management/employee-records/Employee201FileTypes";

export const Employee201RequiredMasterFields = new Set(["employeeId", "lastName", "firstName"]);

export const Employee201RequiredSectionFields: Partial<Record<Employee201SectionId, readonly string[]>> = {
  addresses: ["kind", "fullAddress"],
  contacts: ["kind", "type", "value"],
  identifiers: ["type", "number"],
  assignments: ["payrollGroup"],
  compensation: ["payrollType", "monthlyBasic"],
  payments: ["paymentMode"],
  ledgers: ["kind", "ledgerType", "amountPerCutoff"],
  schedules: ["weeklyScheduleGroup", "restDay"],
  leaveCredits: ["leaveCode"],
  rfidMappings: ["badgeNumber", "mappingStatus"],
  education: ["level", "school"],
  family: ["relationship", "fullName"],
  previousEmployment: ["company", "position"],
  achievements: ["recognition"],
  lifecycle: ["event", "date"],
};

export const Employee201DateFields = new Set(["birthDate", "hiringDate", "regularizationDate", "salaryEffectivityDate", "scheduleValidFrom", "validUntil", "dateFrom", "dateTo", "dateReceived", "date"]);
export const Employee201NumberFields = new Set(["heightCm", "weightKg", "monthlyBasic", "dailyBasic", "hourlyRate", "amountPerCutoff", "credit", "used", "balance", "numberOfPaydays"]);

const FieldOptions: Record<string, readonly string[]> = {
  gender: ["Male", "Female", "Other", "Prefer not to say"],
  civilStatus: ["Single", "Married", "Separated", "Widowed", "Divorced"],
  employmentStatus: ["Probationary", "Regular", "Contractual", "Project-based", "Casual"],
  employeeStatus: ["Active", "Inactive", "Resigned", "Terminated", "Retired"],
  timekeepingStatus: ["Included", "Excluded"],
  withGracePeriod: ["Yes", "No"],
  taxComputation: ["Annualized", "Per cutoff", "Exempt"],
  payrollType: ["Monthly", "Bi-Monthly", "Weekly", "Daily", "Hourly"],
  paymentMode: ["Bank Transfer", "ATM", "Cheque", "Cash"],
  restDay: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Variable"],
  dependent: ["Yes", "No"],
  mappingStatus: ["Linked", "Pending", "Not required"],
  level: ["Elementary", "Secondary", "Vocational", "College", "Postgraduate"],
  minimumWageEarner: ["Yes", "No"],
  event: ["Separation", "Reactivation"],
};

export function getEmployee201FieldOptions(sectionId: Employee201SectionId | "master", key: string): readonly string[] | undefined {
  if (key === "kind") {
    if (sectionId === "addresses") return ["Residential", "Mailing"];
    if (sectionId === "contacts") return ["Primary", "Emergency", "Work"];
    if (sectionId === "ledgers") return ["Income", "Deduction"];
  }
  if (key === "type") {
    if (sectionId === "contacts") return ["Mobile Phone", "Home Phone", "Work Phone", "Email"];
    if (sectionId === "identifiers") return ["SSS number", "PhilHealth number", "Pag-IBIG number", "TIN number", "HMO number"];
    if (sectionId === "lifecycle") return ["Resigned", "Terminated", "Retired", "End of contract"];
  }
  return FieldOptions[key];
}
