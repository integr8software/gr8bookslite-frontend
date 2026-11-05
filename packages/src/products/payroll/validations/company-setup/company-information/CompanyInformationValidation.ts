import { z } from "zod";
import type {
  CompanyInformationErrors,
  CompanyInformationValues,
} from "@gr8books/frontend/products/payroll/types/company-setup/company-information/CompanyInformationTypes";

const optionalEmail = z.string().refine((value) => !value || z.email().safeParse(value).success, "Enter a valid email address.");

export const CompanyInformationStorageSchema = z.object({
  companyCode: z.string(),
  companyStatus: z.string(),
  registeredName: z.string(),
  tradeName: z.string(),
  companyType: z.string(),
  companyTypeOther: z.string(),
  employerSector: z.string(),
  employerSectorOther: z.string(),
  vatRegistrationStatus: z.string(),
  industry: z.string(),
  registrationNumber: z.string(),
  authorizedRepresentative: z.string(),
  payrollAccountStatus: z.string(),
  logoDataUrl: z.string(),
  tin: z.string(),
  birBranchCode: z.string(),
  birRegisteredName: z.string(),
  revenueDistrictOffice: z.string(),
  taxClassification: z.string(),
  sssEmployerNumber: z.string(),
  philhealthEmployerNumber: z.string(),
  pagibigEmployerId: z.string(),
  country: z.string(),
  region: z.string(),
  province: z.string(),
  city: z.string(),
  barangay: z.string(),
  zip: z.string(),
  street: z.string(),
  houseUnit: z.string(),
  houseLotBlock: z.string(),
  subdivision: z.string(),
  sameMailingAddress: z.boolean(),
  mailingAddress: z.string(),
  mailingZip: z.string(),
  mainTelephone: z.string(),
  fax: z.string(),
  mobile: z.string(),
  officialEmail: z.string(),
  payrollEmail: z.string(),
  hrEmail: z.string(),
  website: z.string(),
  foreignCountry: z.string(),
  foreignAddress: z.string(),
  contactPerson: z.string(),
  contactPosition: z.string(),
  contactEmail: z.string(),
  contactMobile: z.string(),
  approvalStatus: z.enum(["Draft", "For Approval"]),
});

const requiredText = z.string().trim().min(1, "This field is required.");

const CompanyInformationSubmitSchema = CompanyInformationStorageSchema.extend({
  companyCode: requiredText,
  registeredName: requiredText,
  companyType: requiredText,
  employerSector: requiredText,
  registrationNumber: z.string(),
  tin: requiredText,
  revenueDistrictOffice: requiredText,
  sssEmployerNumber: requiredText,
  philhealthEmployerNumber: requiredText,
  pagibigEmployerId: requiredText,
  industry: requiredText,
  companyStatus: z.string(),
  payrollAccountStatus: z.string(),
  country: requiredText,
  city: requiredText,
  province: requiredText,
  street: requiredText,
  zip: requiredText,
  mobile: requiredText,
  officialEmail: requiredText.pipe(z.email("Enter a valid email address.")),
  payrollEmail: optionalEmail,
  hrEmail: optionalEmail,
  contactEmail: optionalEmail,
}).superRefine((values, context) => {
  if (!values.sameMailingAddress && !values.mailingAddress.trim()) {
    context.addIssue({ code: "custom", path: ["mailingAddress"], message: "Enter the mailing address." });
  }
  if (values.foreignCountry.trim() && !values.foreignAddress.trim()) {
    context.addIssue({ code: "custom", path: ["foreignAddress"], message: "Enter the foreign address." });
  }
  if (values.foreignAddress.trim() && !values.foreignCountry.trim()) {
    context.addIssue({ code: "custom", path: ["foreignCountry"], message: "Enter the foreign country." });
  }
  if (values.companyType === "Other" && !values.companyTypeOther.trim()) {
    context.addIssue({ code: "custom", path: ["companyTypeOther"], message: "Specify the company type." });
  }
  if (values.employerSector === "Other" && !values.employerSectorOther.trim()) {
    context.addIssue({ code: "custom", path: ["employerSectorOther"], message: "Specify the employer sector." });
  }
});

export function validateCompanyInformation(values: CompanyInformationValues): CompanyInformationErrors {
  const result = CompanyInformationSubmitSchema.safeParse(values);
  if (result.success) return {};

  const errors: CompanyInformationErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof CompanyInformationValues;
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return errors;
}
