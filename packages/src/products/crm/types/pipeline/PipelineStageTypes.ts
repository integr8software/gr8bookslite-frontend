export type PipelineStage = {
  id: string;
  companyId: number;
  code: string;
  name: string;
  description?: string | null;
  defaultProbability: number;
  sortOrder: number;
  color?: string | null;
  isWon: boolean;
  isLost: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CreatePipelineStagePayload = {
  name: string;
  code?: string;
  description?: string;
  defaultProbability?: number;
  color?: string;
  sortOrder?: number;
  isWon?: boolean;
  isLost?: boolean;
};

export type UpdatePipelineStagePayload = Partial<CreatePipelineStagePayload> & {
  isActive?: boolean;
};

export type PipelineViewMode = "board" | "table";

export type PipelineFilters = {
  search?: string;
  dateRange?: string;
  salesOwner?: string;
  product?: string;
  leadSource?: string;
};
