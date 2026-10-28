import { Employee201Sections } from "@gr8books/frontend/products/payroll/constants/employee-management/employee-records/Employee201FileConstants";
import type {
  Employee201File,
  Employee201Record,
  Employee201SectionId,
} from "@gr8books/frontend/products/payroll/types/employee-management/employee-records/Employee201FileTypes";

function record(id: string, values: Record<string, string>, effectiveFrom?: string, effectiveTo?: string): Employee201Record {
  return { id, values, effectiveFrom, effectiveTo };
}

function file(
  id: string,
  master: Employee201Record,
  records: Partial<Record<Employee201SectionId, Employee201Record[]>>,
  notApplicable: Employee201SectionId[] = [],
): Employee201File {
  const emptySections = {} as Record<Employee201SectionId, Employee201Record[]>;
  for (const section of Employee201Sections) emptySections[section.id] = [];
  return { id, master, records: { ...emptySections, ...records }, notApplicable };
}

// Fictitious records only. The previous editable sessionStorage draft is deliberately not read by this view.
export const Employee201PreviewFiles: Employee201File[] = [
  file(
    "preview-201-001",
    record("master-001", {
      employeeId: "DEMO-201-001",
      legacyEmployeeId: "LEGACY-001",
      lastName: "Employee",
      firstName: "Sample",
      middleName: "A",
      nickname: "Sam",
      gender: "Female",
      citizenship: "Filipino",
      birthDate: "1995-04-18",
      birthPlace: "Demo City",
      religion: "Sample denomination (mock)",
      civilStatus: "Single",
      heightCm: "163",
      weightKg: "57",
      picture: "sample-employee-photo.jpg (mock filename only)",
      signature: "sample-employee-signature.png (mock filename only)",
    }),
    {
      addresses: [
        record("address-001", { kind: "Residential", fullAddress: "123 Example Street, Demo City" }, "2026-01-01"),
        record("address-002", { kind: "Mailing", fullAddress: "PO Box 201, Demo City" }, "2026-01-01"),
      ],
      contacts: [
        record("contact-001", { kind: "Primary", type: "Mobile Phone", value: "09170000001" }, "2026-01-01"),
        record(
          "contact-002",
          { kind: "Emergency", type: "Mobile Phone", value: "09170000002", personToNotify: "Demo Contact", relationship: "Sibling" },
          "2026-01-01",
        ),
      ],
      identifiers: [
        record("id-sss", { type: "SSS number", number: "DEMO-SSS-0001" }),
        record("id-ph", { type: "PhilHealth number", number: "DEMO-PH-0002" }),
        record("id-pagibig", { type: "Pag-IBIG number", number: "DEMO-PI-0003" }),
        record("id-tin", { type: "TIN number", number: "DEMO-TIN-0004" }),
        record("id-hmo", { type: "HMO number", number: "DEMO-HMO-0005" }),
      ],
      assignments: [
        record(
          "assignment-001",
          {
            organizationGroup: "Head Office",
            payrollGroup: "REG",
            department: "People Operations",
            location: "Demo City",
            positionLevel: "Associate",
            positionTitle: "HR Assistant",
            hiringDate: "2025-01-01",
            hiredAs: "Probationary",
            employmentStatus: "Probationary",
            employeeStatus: "Active",
            timekeepingStatus: "Included",
            withGracePeriod: "No",
            taxComputation: "Annualized",
          },
          "2025-01-01",
          "2025-06-30",
        ),
        record(
          "assignment-002",
          {
            organizationGroup: "Head Office",
            payrollGroup: "REG",
            department: "People Operations",
            location: "Demo City",
            positionLevel: "Specialist",
            positionTitle: "Payroll Specialist",
            hiringDate: "2025-01-01",
            hiredAs: "Probationary",
            regularizationDate: "2025-07-01",
            employmentStatus: "Regular",
            employeeStatus: "Active",
            timekeepingStatus: "Included",
            withGracePeriod: "No",
            taxComputation: "Annualized",
          },
          "2025-07-01",
        ),
      ],
      compensation: [
        record(
          "compensation-001",
          {
            payrollType: "Monthly",
            monthlyBasic: "24000.00",
            dailyBasic: "1090.91",
            hourlyRate: "136.36",
            minimumWageEarner: "No",
            taxExemptionCode: "ME",
            salaryEffectivityDate: "2025-01-01",
          },
          "2025-01-01",
          "2025-12-31",
        ),
        record(
          "compensation-002",
          {
            payrollType: "Monthly",
            monthlyBasic: "28000.00",
            dailyBasic: "1272.73",
            hourlyRate: "159.09",
            minimumWageEarner: "No",
            taxExemptionCode: "ME",
            salaryEffectivityDate: "2026-01-01",
          },
          "2026-01-01",
        ),
      ],
      payments: [
        record(
          "payment-001",
          {
            paymentMode: "Bank Transfer",
            bank: "Demo Bank",
            accountNumber: "DEMO-ACCOUNT-1234",
            accountName: "Sample Employee",
          },
          "2026-01-01",
        ),
      ],
      ledgers: [
        record(
          "ledger-001",
          { kind: "Income", ledgerType: "DEMO-ALLOWANCE", amountPerCutoff: "500.00", numberOfPaydays: "2" },
          "2026-01-01",
        ),
        record(
          "ledger-002",
          { kind: "Deduction", ledgerType: "DEMO-LOAN", amountPerCutoff: "250.00", numberOfPaydays: "12" },
          "2026-01-01",
        ),
      ],
      schedules: [
        record(
          "schedule-001",
          { weeklyScheduleGroup: "Standard weekday", restDay: "Sunday", scheduleValidFrom: "2025-01-01" },
          "2025-01-01",
          "2025-12-31",
        ),
        record(
          "schedule-002",
          { weeklyScheduleGroup: "Flexible weekday", restDay: "Saturday", scheduleValidFrom: "2026-01-01" },
          "2026-01-01",
        ),
      ],
      leaveCredits: [
        record(
          "leave-001",
          { leaveCode: "VL", credit: "10", used: "0", balance: "10", validUntil: "2026-12-31", transactionId: "DEMO-LC-001" },
          "2026-01-01",
        ),
        record(
          "leave-002",
          { leaveCode: "VL", credit: "0", used: "2", balance: "8", validUntil: "2026-12-31", transactionId: "DEMO-LC-002" },
          "2026-02-01",
        ),
      ],
      rfidMappings: [
        record(
          "rfid-001",
          { badgeNumber: "DEMO-RFID-0001", mappingStatus: "Linked", biometricUserReference: "DEMO-BIO-001" },
          "2026-01-01",
        ),
      ],
      education: [
        record("education-001", {
          level: "College",
          school: "Example University",
          schoolAddress: "Demo City",
          degree: "BS Business Administration",
          dateFrom: "2012-06-01",
          dateTo: "2016-04-01",
        }),
      ],
      family: [
        record("family-001", {
          relationship: "Sibling",
          fullName: "Demo Relative",
          birthDate: "1998-08-01",
          employer: "Example Services",
          occupation: "Customer support associate",
          contactNumber: "09170000003",
          dependent: "No",
        }),
      ],
      previousEmployment: [
        record("employment-001", {
          company: "Example Services",
          companyAddress: "Demo City",
          position: "HR Clerk",
          dateFrom: "2017-01-01",
          dateTo: "2024-12-31",
          reason: "Career growth",
        }),
      ],
      achievements: [
        record("achievement-001", {
          recognition: "Service award",
          dateReceived: "2025-12-15",
          details: "Fictitious recognition for UI preview.",
        }),
      ],
      audit: [
        record("audit-001", {
          actor: "Mock migration",
          timestamp: "2026-01-01 09:00",
          field: "Compensation version",
          before: "24000.00",
          after: "28000.00",
          reason: "Demo annual review",
          source: "Mock 201 file",
        }),
      ],
    },
    ["lifecycle"],
  ),
  file(
    "preview-201-002",
    record("master-002", {
      employeeId: "DEMO-201-002",
      legacyEmployeeId: "LEGACY-002",
      lastName: "Santos",
      firstName: "Demo",
      middleName: "B",
      suffix: "Jr.",
      nickname: "Dee",
      citizenship: "Filipino",
      gender: "Male",
      birthDate: "1992-09-10",
      birthPlace: "Sample City",
      civilStatus: "Married",
      heightCm: "170",
      weightKg: "68",
      picture: "demo-santos-photo.jpg (mock filename only)",
      signature: "demo-santos-signature.png (mock filename only)",
    }),
    {
      addresses: [
        record("address-003", { kind: "Residential", fullAddress: "45 Sample Avenue, Demo City" }, "2025-03-01"),
        record("address-004", { kind: "Mailing", fullAddress: "Unit 2, 45 Sample Avenue, Demo City" }, "2025-03-01"),
      ],
      contacts: [
        record("contact-003", { kind: "Primary", type: "Email", value: "demo.santos@example.invalid" }, "2025-03-01"),
        record("contact-004", {
          kind: "Emergency",
          type: "Mobile Phone",
          value: "09170000004",
          personToNotify: "Sample Santos",
          relationship: "Spouse",
        }, "2025-03-01"),
      ],
      assignments: [
        record(
          "assignment-003",
          {
            organizationGroup: "Head Office",
            payrollGroup: "REG",
            department: "Operations",
            location: "Demo City",
            positionLevel: "Associate",
            positionTitle: "Operations Assistant",
            hiringDate: "2025-03-01",
            hiredAs: "Probationary",
            employmentStatus: "Probationary",
            employeeStatus: "Inactive",
            timekeepingStatus: "Excluded",
            withGracePeriod: "No",
            taxComputation: "Per cutoff",
          },
          "2025-03-01",
          "2025-12-31",
        ),
        record(
          "assignment-004",
          {
            organizationGroup: "Head Office",
            payrollGroup: "REG",
            department: "Operations",
            location: "Demo City",
            positionLevel: "Associate",
            positionTitle: "Operations Assistant",
            hiringDate: "2025-03-01",
            hiredAs: "Probationary",
            regularizationDate: "2026-02-01",
            employmentStatus: "Regular",
            employeeStatus: "Active",
            timekeepingStatus: "Included",
            withGracePeriod: "No",
            taxComputation: "Per cutoff",
          },
          "2026-02-01",
        ),
      ],
      compensation: [
        record(
          "compensation-003",
          {
            payrollType: "Monthly",
            monthlyBasic: "22000.00",
            minimumWageEarner: "No",
            salaryEffectivityDate: "2025-03-01",
          },
          "2025-03-01",
        ),
      ],
      payments: [record("payment-002", { paymentMode: "Cash" }, "2025-03-01")],
      schedules: [
        record(
          "schedule-003",
          { weeklyScheduleGroup: "Standard weekday", restDay: "Sunday", scheduleValidFrom: "2025-03-01" },
          "2025-03-01",
        ),
      ],
      lifecycle: [
        record(
          "lifecycle-001",
          {
            event: "Separation",
            date: "2025-12-31",
            type: "End of contract",
            reason: "Fixed-term assignment completed (mock).",
          },
          "2025-12-31",
        ),
        record(
          "lifecycle-002",
          { event: "Reactivation", date: "2026-02-01", reason: "Rehired for a new Operations assignment (mock)." },
          "2026-02-01",
        ),
      ],
      audit: [
        record("audit-002", {
          actor: "Mock migration",
          timestamp: "2026-02-01 10:00",
          field: "Employee status",
          before: "Inactive",
          after: "Active",
          reason: "Demo reactivation",
          source: "Mock 201 file",
        }),
      ],
    },
    ["identifiers", "ledgers", "leaveCredits", "rfidMappings", "education", "family", "previousEmployment", "achievements"],
  ),
];
