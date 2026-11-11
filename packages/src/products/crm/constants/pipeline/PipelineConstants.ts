import type { Opportunity, OpportunityStage } from "../../types/opportunities/OpportunityTypes";
import type { PipelineStage } from "../../types/pipeline/PipelineStageTypes";

export const DefaultPipelineStages: Omit<PipelineStage, "companyId" | "createdAt" | "updatedAt">[] = [
  {
    id: "stage-needs-analysis",
    code: "needs-analysis",
    name: "Needs Analysis",
    description: "Initial discovery and requirement gathering",
    defaultProbability: 20,
    sortOrder: 0,
    color: "sky",
    isWon: false,
    isLost: false,
    isActive: true,
  },
  {
    id: "stage-demo-assessment",
    code: "demo-assessment",
    name: "Demo / Assessment",
    description: "Product demonstration and solution viability",
    defaultProbability: 40,
    sortOrder: 1,
    color: "teal",
    isWon: false,
    isLost: false,
    isActive: true,
  },
  {
    id: "stage-scoping",
    code: "scoping",
    name: "Scoping",
    description: "Technical scope of work and implementation plan",
    defaultProbability: 50,
    sortOrder: 2,
    color: "blue",
    isWon: false,
    isLost: false,
    isActive: true,
  },
  {
    id: "stage-quotation-sent",
    code: "quotation-sent",
    name: "Quotation Sent",
    description: "Formal proposal and pricing delivered to client",
    defaultProbability: 70,
    sortOrder: 3,
    color: "purple",
    isWon: false,
    isLost: false,
    isActive: true,
  },
  {
    id: "stage-negotiation",
    code: "negotiation",
    name: "Negotiation",
    description: "Contractual and final commercial terms negotiation",
    defaultProbability: 80,
    sortOrder: 4,
    color: "amber",
    isWon: false,
    isLost: false,
    isActive: true,
  },
  {
    id: "stage-closed-won",
    code: "closed-won",
    name: "Closed Won",
    description: "Contract signed and deal won",
    defaultProbability: 100,
    sortOrder: 5,
    color: "emerald",
    isWon: true,
    isLost: false,
    isActive: true,
  },
  {
    id: "stage-closed-lost",
    code: "closed-lost",
    name: "Closed Lost",
    description: "Deal disqualified or lost to competitor",
    defaultProbability: 0,
    sortOrder: 6,
    color: "rose",
    isWon: false,
    isLost: true,
    isActive: true,
  },
];

export const StageColorStyles: Record<string, { badge: string; border: string; bar: string; text: string }> = {
  sky: {
    badge: "bg-sky-50 text-sky-700 border-sky-200",
    border: "border-sky-300",
    bar: "bg-sky-500",
    text: "text-sky-600",
  },
  teal: {
    badge: "bg-teal-50 text-teal-700 border-teal-200",
    border: "border-teal-300",
    bar: "bg-teal-500",
    text: "text-teal-600",
  },
  blue: {
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    border: "border-blue-300",
    bar: "bg-blue-600",
    text: "text-blue-600",
  },
  purple: {
    badge: "bg-purple-50 text-purple-700 border-purple-200",
    border: "border-purple-300",
    bar: "bg-purple-600",
    text: "text-purple-600",
  },
  amber: {
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    border: "border-amber-300",
    bar: "bg-amber-500",
    text: "text-amber-600",
  },
  emerald: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    border: "border-emerald-300",
    bar: "bg-emerald-500",
    text: "text-emerald-600",
  },
  rose: {
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    border: "border-rose-300",
    bar: "bg-rose-500",
    text: "text-rose-600",
  },
};

export const AvailableStageColors = [
  { label: "Sky Blue", value: "sky" },
  { label: "Teal", value: "teal" },
  { label: "Navy Blue", value: "blue" },
  { label: "Purple", value: "purple" },
  { label: "Amber / Orange", value: "amber" },
  { label: "Emerald Green", value: "emerald" },
  { label: "Rose / Coral", value: "rose" },
];

export function mapPipelineStageToEnum(stage: PipelineStage): OpportunityStage {
  if (stage.isWon || stage.code === "closed-won") return "CLOSED_WON";
  if (stage.isLost || stage.code === "closed-lost") return "CLOSED_LOST";
  if (stage.code === "needs-analysis") return "DISCOVERY";
  if (stage.code === "demo-assessment" || stage.code === "scoping") return "QUALIFICATION";
  if (stage.code === "quotation-sent") return "PROPOSAL";
  if (stage.code === "negotiation") return "NEGOTIATION";
  return "DISCOVERY";
}

export function resolveOpportunityStage(
  opp: Opportunity,
  stages: PipelineStage[],
): PipelineStage | undefined {
  if (!stages || stages.length === 0) return undefined;

  // 1. Exact stageId match
  if (opp.stageId) {
    const foundById = stages.find((s) => String(s.id) === String(opp.stageId));
    if (foundById) return foundById;
  }

  // 2. Exact customStageName match
  if (opp.customStageName) {
    const foundByName = stages.find(
      (s) => s.name.trim().toLowerCase() === opp.customStageName!.trim().toLowerCase(),
    );
    if (foundByName) return foundByName;
  }

  // 3. Exact stage code match
  if (opp.stage) {
    const foundByCode = stages.find((s) => s.code.toLowerCase() === opp.stage.toLowerCase());
    if (foundByCode) return foundByCode;
  }

  // 4. Legacy enum mapping
  if (opp.stage === "DISCOVERY") {
    return stages.find((s) => s.code === "needs-analysis") || stages[0];
  }
  if (opp.stage === "QUALIFICATION") {
    return (
      stages.find((s) => s.code === "demo-assessment") ||
      stages.find((s) => s.code === "scoping") ||
      stages[0]
    );
  }
  if (opp.stage === "PROPOSAL") {
    return stages.find((s) => s.code === "quotation-sent") || stages[0];
  }
  if (opp.stage === "NEGOTIATION") {
    return stages.find((s) => s.code === "negotiation") || stages[0];
  }
  if (opp.stage === "CLOSED_WON") {
    return stages.find((s) => s.code === "closed-won" || s.isWon) || stages[0];
  }
  if (opp.stage === "CLOSED_LOST") {
    return stages.find((s) => s.code === "closed-lost" || s.isLost) || stages[0];
  }

  // 5. Default fallback to first column
  return stages[0];
}
