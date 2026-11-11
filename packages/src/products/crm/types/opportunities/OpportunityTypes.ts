export type OpportunityStage =
  | "DISCOVERY"
  | "QUALIFICATION"
  | "PROPOSAL"
  | "NEGOTIATION"
  | "CLOSED_WON"
  | "CLOSED_LOST";

export type OpportunityType =
  | "NEW_BUSINESS"
  | "EXISTING_BUSINESS"
  | "UPSELL"
  | "RENEWAL";

export type Opportunity = {
  id: string;
  companyId: number;
  branchUnitId?: number | null;
  opportunityNo: string;
  title: string;
  description?: string | null;
  stage: OpportunityStage;
  stageId?: string | null;
  customStageName?: string | null;
  stageEnteredAt?: string | null;
  productName?: string | null;
  leadSource?: string | null;
  type: OpportunityType;
  amount: number;
  probability: number;
  expectedCloseDate?: string | null;
  actualCloseDate?: string | null;
  accountName: string;
  contactPerson?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  leadId?: string | null;
  assignedToUserId?: number | null;
  assignedToName?: string | null;
  winLossReason?: string | null;
  competitionNotes?: string | null;
  notes?: string | null;
  createdByUserId?: number | null;
  updatedByUserId?: number | null;
  createdAt: string;
  updatedAt: string;
};

export type OpportunityStageSummary = {
  discovery: number;
  qualification: number;
  proposal: number;
  negotiation: number;
  closedWon: number;
  closedLost: number;
  pipelineTotalAmount: number;
  weightedForecastAmount: number;
};

export type OpportunityPaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type OpportunityListResponse = {
  items: Opportunity[];
  meta: OpportunityPaginationMeta;
  summary: OpportunityStageSummary;
};

export type OpportunityQueryParams = {
  page?: number;
  limit?: number;
  search?: string;
  stage?: OpportunityStage;
  stageId?: string;
  customStageName?: string;
  productName?: string;
  type?: OpportunityType;
  assignedToUserId?: number;
};

export type CreateOpportunityPayload = {
  title: string;
  description?: string;
  accountName: string;
  contactPerson?: string;
  contactEmail?: string;
  contactPhone?: string;
  stage?: OpportunityStage;
  stageId?: string;
  customStageName?: string;
  productName?: string;
  type?: OpportunityType;
  amount?: number;
  probability?: number;
  expectedCloseDate?: string;
  assignedToUserId?: number;
  assignedToName?: string;
  branchUnitId?: number;
  leadId?: string;
  notes?: string;
};

export type UpdateOpportunityPayload = Partial<CreateOpportunityPayload> & {
  winLossReason?: string;
  competitionNotes?: string;
  actualCloseDate?: string;
};
