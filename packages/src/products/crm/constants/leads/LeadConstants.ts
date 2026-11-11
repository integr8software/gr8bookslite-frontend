import type { LeadFormValues, LeadSource, LeadStatus } from "../../types/leads/LeadTypes";

export const LeadRouteHref = "/crm/commercial/leads";

export const LeadStatusOptions: Array<{ value: LeadStatus | "ALL"; label: string }> = [
  { value: "ALL", label: "All Status" },
  { value: "NEW", label: "New" },
  { value: "CONTACTED", label: "Contacted" },
  { value: "QUALIFIED", label: "Qualified" },
  { value: "PROPOSAL", label: "Proposal" },
  { value: "NEGOTIATION", label: "Negotiation" },
  { value: "CONVERTED", label: "Converted" },
  { value: "UNQUALIFIED", label: "Unqualified" },
];

export const LeadSourceOptions: Array<{ value: LeadSource | "ALL"; label: string }> = [
  { value: "ALL", label: "All Sources" },
  { value: "WEBSITE", label: "Website" },
  { value: "FACEBOOK", label: "Facebook" },
  { value: "REFERRAL", label: "Referral" },
  { value: "EMAIL_CAMPAIGN", label: "Email Campaign" },
  { value: "COLD_CALL", label: "Cold Call" },
  { value: "EVENT", label: "Event / Expo" },
  { value: "OTHER", label: "Other" },
];

export const LeadStatusStyles: Record<LeadStatus, string> = {
  NEW: "bg-blue-50 text-blue-700 border-blue-200",
  CONTACTED: "bg-sky-50 text-sky-700 border-sky-200",
  QUALIFIED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  PROPOSAL: "bg-purple-50 text-purple-700 border-purple-200",
  NEGOTIATION: "bg-amber-50 text-amber-700 border-amber-200",
  CONVERTED: "bg-teal-50 text-teal-800 border-teal-200",
  UNQUALIFIED: "bg-gray-100 text-gray-600 border-gray-200",
};

export const LeadStatusLabels: Record<LeadStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  QUALIFIED: "Qualified",
  PROPOSAL: "Proposal",
  NEGOTIATION: "Negotiation",
  CONVERTED: "Converted",
  UNQUALIFIED: "Unqualified",
};

export const LeadSourceLabels: Record<LeadSource, string> = {
  WEBSITE: "Website",
  FACEBOOK: "Facebook",
  REFERRAL: "Referral",
  EMAIL_CAMPAIGN: "Email Campaign",
  COLD_CALL: "Cold Call",
  EVENT: "Event / Expo",
  OTHER: "Other",
};

export const LeadDefaultFormValues: LeadFormValues = {
  companyName: "",
  contactPerson: "",
  position: "",
  email: "",
  contactNo: "",
  address: "",
  status: "NEW",
  source: "WEBSITE",
  customSource: "",
  estimatedValue: 0,
  assignedToName: "",
  notes: "",
};
