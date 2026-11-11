export interface CrmDashboardKpis {
  totalPipelineValue: number;
  weightedForecast: number;
  openOpportunitiesCount: number;
  wonDealsCount: number;
  wonDealsValue: number;
  lostDealsCount: number;
  winRatePercent: number;
  totalLeadsCount: number;
  newLeadsCount: number;
  qualifiedLeadsCount: number;
}

export interface CrmDashboardStageDistribution {
  id: string;
  name: string;
  color: string;
  count: number;
  totalAmount: number;
  defaultProbability: number;
}

export interface CrmDashboardLeadSource {
  source: string;
  label: string;
  count: number;
  totalEstimatedValue: number;
  percentage: number;
}

export interface CrmDashboardMonthlyForecast {
  monthKey: string;
  monthLabel: string;
  count: number;
  grossAmount: number;
  weightedAmount: number;
}

export interface CrmDashboardSalesRep {
  name: string;
  activeDealsCount: number;
  totalPipeline: number;
  wonDealsCount: number;
  wonValue: number;
}

export interface CrmDashboardTopDeal {
  id: string;
  opportunityNo: string;
  title: string;
  accountName: string;
  amount: number;
  probability: number;
  stageName: string;
  stageColor: string;
  expectedCloseDate: string | null;
  assignedToName: string | null;
}

export interface CrmDashboardRecentLead {
  id: string;
  leadNo: string;
  companyName: string;
  contactPerson: string;
  estimatedValue: number;
  status: string;
  source: string;
  createdAt: string;
}

export interface CrmDashboardSummary {
  kpis: CrmDashboardKpis;
  stages: CrmDashboardStageDistribution[];
  leadSources: CrmDashboardLeadSource[];
  monthlyForecast: CrmDashboardMonthlyForecast[];
  salesReps: CrmDashboardSalesRep[];
  topClosingDeals: CrmDashboardTopDeal[];
  recentLeads: CrmDashboardRecentLead[];
}
