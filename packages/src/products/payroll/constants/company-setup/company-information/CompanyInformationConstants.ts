import type { CompanyInformationTab, CompanyTextField } from "@gr8books/frontend/products/payroll/types/company-setup/company-information/CompanyInformationTypes";

export const CompanyInformationStorageKey = "mock.companyInformation";
export const CompanyInformationSavedEvent = "payroll:company-information-saved";

export const CompanyInformationTabs: { id: CompanyInformationTab; label: string }[] = [
  { id: "general", label: "Company profile" },
  { id: "government", label: "Government IDs" },
  { id: "address", label: "Address & contacts" },
];

export type CompanyFieldDefinition = {
  key: CompanyTextField;
  label: string;
  required?: boolean;
  type?: "email" | "tel" | "url";
  options?: readonly string[];
};

export const CompanyIdentityFields: CompanyFieldDefinition[] = [
  { key: "companyCode", label: "Company Code", required: true },
  { key: "companyStatus", label: "Company Status", required: true, options: ["Active", "Inactive", "Suspended"] },
  { key: "registeredName", label: "Registered Company Name", required: true },
  { key: "tradeName", label: "Trade Name / Business Name" },
  {
    key: "companyType",
    label: "Company Type",
    required: true,
    options: ["Corporation", "Partnership", "Cooperative", "Sole Proprietorship", "Government", "Nonprofit", "Other"],
  },
  { key: "employerSector", label: "Employer Sector", required: true, options: ["Private", "Government"] },
  { key: "vatRegistrationStatus", label: "VAT Registration Status", options: ["VAT Registered", "Non-VAT", "Exempt"] },
  {
    key: "industry",
    label: "Industry",
    required: true,
    options: ["Information Technology", "Professional Services", "Retail", "Manufacturing", "Education", "Healthcare"],
  },
  { key: "registrationNumber", label: "SEC / CDA / DTI Registration Number", required: true },
  { key: "authorizedRepresentative", label: "Authorized Representative" },
  { key: "payrollAccountStatus", label: "Payroll Account Status", required: true, options: ["Active", "Inactive", "Pending"] },
];

export const CompanyGovernmentFields: CompanyFieldDefinition[] = [
  { key: "tin", label: "Taxpayer Identification Number", required: true },
  { key: "birBranchCode", label: "BIR Branch Code" },
  { key: "birRegisteredName", label: "BIR Registered Business Name" },
  { key: "revenueDistrictOffice", label: "Revenue District Office", required: true },
  { key: "taxClassification", label: "Tax Classification" },
  { key: "sssEmployerNumber", label: "SSS Employer Number", required: true },
  { key: "philhealthEmployerNumber", label: "PhilHealth Employer Number / PEN", required: true },
  { key: "pagibigEmployerId", label: "Pag-IBIG Employer ID", required: true },
];

export const CompanyAddressFields: CompanyFieldDefinition[] = [
  {
    key: "country",
    label: "Country",
    required: true,
    options: ["Philippines", "Singapore", "Malaysia", "United States", "United Kingdom"],
  },
  { key: "region", label: "Region" },
  { key: "province", label: "Province", required: true },
  { key: "city", label: "City / Municipality", required: true },
  { key: "barangay", label: "Barangay" },
  { key: "zip", label: "ZIP Code", required: true },
  { key: "street", label: "Street / Building Name", required: true },
  { key: "houseLotBlock", label: "House / Lot / Block" },
  { key: "houseUnit", label: "Room / Floor / Unit" },
  { key: "subdivision", label: "Subdivision" },
];

export const CompanyContactFields: CompanyFieldDefinition[] = [
  { key: "mainTelephone", label: "Main Telephone Number", type: "tel" },
  { key: "fax", label: "Fax Number", type: "tel" },
  { key: "mobile", label: "Mobile Number", required: true, type: "tel" },
  { key: "officialEmail", label: "Official Email Address", required: true, type: "email" },
  { key: "payrollEmail", label: "Payroll Email Address", type: "email" },
  { key: "hrEmail", label: "HR Email Address", type: "email" },
  { key: "website", label: "Company Website", type: "url" },
  { key: "contactPerson", label: "Contact Person" },
  { key: "contactPosition", label: "Contact Person Position" },
  { key: "contactEmail", label: "Contact Person Email", type: "email" },
  { key: "contactMobile", label: "Contact Person Mobile Number", type: "tel" },
];

export const CompanyForeignAddressFields: CompanyFieldDefinition[] = [
  { key: "foreignCountry", label: "Foreign Country" },
  { key: "foreignAddress", label: "Foreign Address" },
];

export const CompanyCompletionFields = [
  "companyCode",
  "registeredName",
  "companyType",
  "employerSector",
  "registrationNumber",
  "tin",
  "revenueDistrictOffice",
  "sssEmployerNumber",
  "philhealthEmployerNumber",
  "pagibigEmployerId",
  "industry",
  "companyStatus",
  "country",
  "city",
  "province",
  "street",
  "zip",
  "officialEmail",
  "mobile",
] as const;
