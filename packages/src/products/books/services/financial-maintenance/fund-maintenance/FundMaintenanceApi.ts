import {
  fundMaintenanceControllerCreateV1,
  fundMaintenanceControllerCloseV1,
  fundMaintenanceControllerFindAllV1,
  fundMaintenanceControllerFindOptionsV1,
  fundMaintenanceControllerGetBalanceV1,
  fundMaintenanceControllerGetHistoryV1,
  fundMaintenanceControllerReassignResponsibilityCenterV1,
  fundMaintenanceControllerTurnoverV1,
  fundMaintenanceControllerUpdateStatusV1,
  fundMaintenanceControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/fund-maintenance/fund-maintenance";
import type {
  CreateFundMaintenanceDto,
  FundBalanceResponseDto,
  FundHistoryResponseDto,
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
export type FundBalance = FundBalanceResponseDto;
export type FundOptionsQuery = {
  classification?: FundMaintenanceControllerFindOptionsV1Classification;
  statuses?: FundMaintenanceControllerFindOptionsV1StatusesItem[];
  branchUnitId?: number | null;
};

export const FundMaintenanceQueryKeys = {
  all: ["fund-maintenance"] as const,
  options: (companyId: number | null, query: FundOptionsQuery) => [...FundMaintenanceQueryKeys.all, "options", companyId, query] as const,
  balance: (companyId: number | null, fundId: string, asOf?: string) => [...FundMaintenanceQueryKeys.all, "balance", companyId, fundId, asOf ?? null] as const,
  history: (companyId: number | null, fundId: string) => [...FundMaintenanceQueryKeys.all, "history", companyId, fundId] as const,
};

/** The list is small (one row per accountable fund), so it loads in one request and filters on the client like other maintenance lists. */
export async function fetchFunds(branchUnitId?: number | null): Promise<FundMaintenanceListResponseDto> {
  return fundMaintenanceControllerFindAllV1({ limit: 500, ...(branchUnitId ? { branchUnitId } : {}) });
}

export async function fetchFundOptions(query: FundOptionsQuery): Promise<FundReference[]> {
  const { branchUnitId, ...rest } = query;
  return (await fundMaintenanceControllerFindOptionsV1({ ...rest, ...(branchUnitId ? { branchUnitId } : {}) })).funds;
}

/** Balance of one fund as of `asOf` (ISO date-time, default now). */
export async function fetchFundBalance(id: string, asOf?: string): Promise<FundBalance> {
  return fundMaintenanceControllerGetBalanceV1(id, asOf ? { asOf } : undefined);
}

export async function saveFund(payload: FundSavePayload, id?: string): Promise<Fund> {
  return (id ? await fundMaintenanceControllerUpdateV1(id, payload) : await fundMaintenanceControllerCreateV1(payload)).fund;
}

export async function setFundStatus(id: string, status: UpdateFundMaintenanceStatusDtoStatus, remarks?: string): Promise<Fund> {
  return (await fundMaintenanceControllerUpdateStatusV1(id, { status, ...(remarks ? { remarks } : {}) })).fund;
}

export type FundHistory = FundHistoryResponseDto;

/** Cash movements with a running balance, custodian periods and counts of one fund. */
export async function fetchFundHistory(id: string, query?: { from?: string; to?: string; page?: number; limit?: number }): Promise<FundHistory> {
  return fundMaintenanceControllerGetHistoryV1(id, query);
}

/** Completes a custodian turnover from an approved, settled TURNOVER count sheet. */
export async function turnOverFund(id: string, countSheetId: string, remarks?: string): Promise<Fund> {
  return (await fundMaintenanceControllerTurnoverV1(id, { countSheetId, ...(remarks ? { remarks } : {}) })).fund;
}

export async function closeFund(id: string, remarks?: string): Promise<Fund> {
  return (await fundMaintenanceControllerCloseV1(id, remarks ? { remarks } : {})).fund;
}

export async function reassignFundResponsibilityCenter(id: string, responsibilityCenterId: string, reason: string): Promise<Fund> {
  return (await fundMaintenanceControllerReassignResponsibilityCenterV1(id, { responsibilityCenterId, reason })).fund;
}
