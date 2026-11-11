import type {
  Opportunity,
  OpportunityStage,
  OpportunityType,
} from "@gr8books/frontend/products/crm/types/opportunities/OpportunityTypes";
import type { OpportunityFormValues } from "@gr8books/frontend/products/crm/validations/opportunities/OpportunityValidation";

export const OpportunityRouteHref = "/crm/commercial/opportunities";

export const OpportunityDefaultFormValues: OpportunityFormValues = {
  title: "",
  description: "",
  accountName: "",
  contactPerson: "",
  contactEmail: "",
  contactPhone: "",
  stage: "DISCOVERY",
  type: "NEW_BUSINESS",
  amount: 0,
  probability: 10,
  expectedCloseDate: "",
  assignedToName: "",
  notes: "",
  winLossReason: "",
  competitionNotes: "",
};

export const OpportunityStageLabels: Record<OpportunityStage, string> = {
  DISCOVERY: "Discovery",
  QUALIFICATION: "Qualification",
  PROPOSAL: "Proposal",
  NEGOTIATION: "Negotiation",
  CLOSED_WON: "Closed Won",
  CLOSED_LOST: "Closed Lost",
};

export const OpportunityStageColors: Record<
  OpportunityStage,
  { bg: string; text: string; border: string; badge: "sky" | "citron" | "coral" | "dark" | "neutral" }
> = {
  DISCOVERY: {
    bg: "bg-sky-50",
    text: "text-sky-700",
    border: "border-sky-200",
    badge: "sky",
  },
  QUALIFICATION: {
    bg: "bg-blue-50",
    text: "text-blue-700",
    border: "border-blue-200",
    badge: "sky",
  },
  PROPOSAL: {
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    badge: "citron",
  },
  NEGOTIATION: {
    bg: "bg-purple-50",
    text: "text-purple-700",
    border: "border-purple-200",
    badge: "dark",
  },
  CLOSED_WON: {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-200",
    badge: "dark",
  },
  CLOSED_LOST: {
    bg: "bg-rose-50",
    text: "text-rose-700",
    border: "border-rose-200",
    badge: "coral",
  },
};

export const OpportunityTypeLabels: Record<OpportunityType, string> = {
  NEW_BUSINESS: "New Business",
  EXISTING_BUSINESS: "Existing Business",
  UPSELL: "Upsell / Cross-sell",
  RENEWAL: "Contract Renewal",
};

export const DefaultOpportunityStageProbabilities: Record<OpportunityStage, number> = {
  DISCOVERY: 10,
  QUALIFICATION: 30,
  PROPOSAL: 60,
  NEGOTIATION: 80,
  CLOSED_WON: 100,
  CLOSED_LOST: 0,
};
