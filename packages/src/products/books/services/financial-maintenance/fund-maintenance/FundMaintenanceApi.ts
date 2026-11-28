import {
  fundMaintenanceControllerCreateV1,
  fundMaintenanceControllerFindAllV1,
  fundMaintenanceControllerFindOptionsV1,
  fundMaintenanceControllerUpdateStatusV1,
  fundMaintenanceControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/fund-maintenance/fund-maintenance";
import type {
  CreateFundMaintenanceDto,
  FundMaintenanceListResponseDto,
  FundMaintenanceReferenceResponseDto,
  FundMaintenanceControllerFindOptionsV1Classification,
  FundMaintenanceControllerFindOptionsV1StatusesItem,
  FundMaintenanceResponseDto,
  UpdateFundMaintenanceStatusDtoStatus,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export type Fund = FundMaintenanceResponseDto;
export type FundReference = FundMaintenanceReferenceResponseDto;
export type FundSavePayload = CreateFundMaintenanceDto;

/** The list is small (one row per accountable fund), so it loads in one request and filters on the client like other maintenance lists. */
export async function fetchFunds(branchUnitId?: number | null): Promise<FundMaintenanceListResponseDto> {
  return fundMaintenanceControllerFindAllV1({ limit: 500, ...(branchUnitId ? { branchUnitId } : {}) });
}

export async function fetchFundOptions(query: {
  classification?: FundMaintenanceControllerFindOptionsV1Classification;
  statuses?: FundMaintenanceControllerFindOptionsV1StatusesItem[];
  branchUnitId?: number | null;
}): Promise<FundReference[]> {
  const { branchUnitId, ...rest } = query;
  return (await fundMaintenanceControllerFindOptionsV1({ ...rest, ...(branchUnitId ? { branchUnitId } : {}) })).funds;
}

export async function saveFund(payload: FundSavePayload, id?: string): Promise<Fund> {
  return (id ? await fundMaintenanceControllerUpdateV1(id, payload) : await fundMaintenanceControllerCreateV1(payload)).fund;
}

export async function setFundStatus(id: string, status: UpdateFundMaintenanceStatusDtoStatus): Promise<Fund> {
  return (await fundMaintenanceControllerUpdateStatusV1(id, { status })).fund;
}
