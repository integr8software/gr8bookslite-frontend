export type LeadStatus =
  | "NEW"
  | "CONTACTED"
  | "QUALIFIED"
  | "PROPOSAL"
  | "NEGOTIATION"
  | "CONVERTED"
  | "UNQUALIFIED";

export type LeadSource =
  | "WEBSITE"
  | "FACEBOOK"
  | "REFERRAL"
  | "EMAIL_CAMPAIGN"
  | "COLD_CALL"
  | "EVENT"
  | "OTHER";

export type Lead = {
  id: string;
  companyId: number;
  branchUnitId?: number | null;
  leadNo: string;
  companyName: string;
  contactPerson: string;
  position?: string | null;
  email?: string | null;
  contactNo?: string | null;
  address?: string | null;
  status: LeadStatus;
  source: LeadSource;
  customSource?: string | null;
  estimatedValue: number;
  assignedToUserId?: number | null;
  assignedToName?: string | null;
  qualificationNotes?: string | null;
  disqualificationReason?: string | null;
  convertedAt?: string | null;
  convertedAccountId?: string | null;
  convertedContactId?: string | null;
  convertedOpportunityId?: string | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type LeadListSummary = {
  totalLeads: number;
  newLeads: number;
  qualifiedLeads: number;
  unqualifiedLeads: number;
  totalEstimatedPipelineValue: number;
};

export type LeadPaginationMeta = {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
};

export type LeadListResponse = {
  items: Lead[];
  meta: LeadPaginationMeta;
  summary: LeadListSummary;
};

export type LeadFormValues = {
  companyName: string;
  contactPerson: string;
  position?: string;
  email?: string;
  contactNo?: string;
  address?: string;
  status: LeadStatus;
  source: LeadSource;
  customSource?: string;
  estimatedValue?: number;
  assignedToName?: string;
  notes?: string;
};

export type LeadFilters = {
  page?: number;
  limit?: number;
  search?: string;
  status?: LeadStatus | "ALL";
  source?: LeadSource | "ALL";
  sortBy?: "createdAt" | "companyName" | "status" | "estimatedValue";
  sortOrder?: "asc" | "desc";
};
