import {
  fundsControllerCreateV1,
  fundsControllerCloseV1,
  fundsControllerFindAllV1,
  fundsControllerFindOneV1,
  fundsControllerFindOpeningCandidatesV1,
  fundsControllerFindOptionsV1,
  fundsControllerGetBalanceV1,
  fundsControllerGetHistoryV1,
  fundsControllerGetOpeningV1,
  fundsControllerReassignResponsibilityCenterV1,
  fundsControllerSaveOpeningV1,
  fundsControllerTurnoverV1,
  fundsControllerUpdateOpeningStatusV1,
  fundsControllerUpdateStatusV1,
  fundsControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/funds/funds";
import type {
  CreateFundsDto,
  FundBalanceResponseDto,
  FundOpeningCandidateResponseDto,
  FundOpeningContainerResponseDto,
  FundOpeningResponseDto,
  SaveFundOpeningDto,
  UpdateFundOpeningStatusDtoAction,
  FundHistoryResponseDto,
  FundsListResponseDto,
  FundsReferenceResponseDto,
  FundsControllerFindOptionsV1Classification,
  FundsControllerFindOptionsV1StatusesItem,
  FundsResponseDto,
  UpdateFundsStatusDtoStatus,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";

export type Fund = FundsResponseDto;
export type FundReference = FundsReferenceResponseDto;
export type FundBalance = FundBalanceResponseDto;
export type FundOptionsQuery = {
  classification?: FundsControllerFindOptionsV1Classification;
  statuses?: FundsControllerFindOptionsV1StatusesItem[];
  branchUnitId?: number | null;
};

export const FundsQueryKeys = {
  all: ["funds"] as const,
  options: (companyId: number | null, query: FundOptionsQuery) => [...FundsQueryKeys.all, "options", companyId, query] as const,
  detail: (companyId: number | null, fundId: string) => [...FundsQueryKeys.all, "detail", companyId, fundId] as const,
  balance: (companyId: number | null, fundId: string, asOf?: string) => [...FundsQueryKeys.all, "balance", companyId, fundId, asOf ?? null] as const,
  history: (companyId: number | null, fundId: string) => [...FundsQueryKeys.all, "history", companyId, fundId] as const,
  opening: (companyId: number | null, fundId: string) => [...FundsQueryKeys.all, "opening", companyId, fundId] as const,
  openingCandidates: (companyId: number | null, fundId: string) => [...FundsQueryKeys.all, "opening-candidates", companyId, fundId] as const,
  defaultAccounts: (companyId: number | null) => [...FundsQueryKeys.all, "default-accounts", companyId] as const,
};

export type FundDefaultAccount = { accountId: string; accountCode: string; accountTitle: string } | null;

/** Default Fund Account per classification, from Default Accounts (Petty Cash Fund, Revolving Fund). Called by hand: not in the generated client yet. */
export async function fetchFundDefaultAccounts() {
  return (await ApiClient.get<Record<"PETTY_CASH" | "REVOLVING_FUND", FundDefaultAccount>>("/financial-setup/funds/default-accounts")).data;
}

/** The list is small (one row per accountable fund), so it loads in one request and filters on the client like other maintenance lists. */
export async function fetchFunds(branchUnitId?: number | null): Promise<FundsListResponseDto> {
  return fundsControllerFindAllV1({ limit: 500, ...(branchUnitId ? { branchUnitId } : {}) });
}

export async function fetchFundOptions(query: FundOptionsQuery): Promise<FundReference[]> {
  const { branchUnitId, ...rest } = query;
  // Repeat keys (statuses=A&statuses=B): axios's default `statuses[]=` is an unknown property the backend rejects (400).
  return (await fundsControllerFindOptionsV1({ ...rest, ...(branchUnitId ? { branchUnitId } : {}) }, { paramsSerializer: { indexes: null } })).funds;
}

/** Balance of one fund as of `asOf` (ISO date-time, default now). */
export async function fetchFundBalance(id: string, asOf?: string): Promise<FundBalance> {
  return fundsControllerGetBalanceV1(id, asOf ? { asOf } : undefined);
}

export async function fetchFund(id: string): Promise<Fund> {
  return (await fundsControllerFindOneV1(id)).fund as Fund;
}

export async function saveFund(payload: CreateFundsDto, id?: string): Promise<Fund> {
  return (id ? await fundsControllerUpdateV1(id, payload) : await fundsControllerCreateV1(payload)).fund;
}

export async function setFundStatus(id: string, status: UpdateFundsStatusDtoStatus, remarks?: string): Promise<Fund> {
  return (await fundsControllerUpdateStatusV1(id, { status, ...(remarks ? { remarks } : {}) })).fund;
}

export type FundHistory = FundHistoryResponseDto;

/** Cash movements with a running balance, custodian periods and counts of one fund. */
export async function fetchFundHistory(id: string, query?: { from?: string; to?: string; page?: number; limit?: number }): Promise<FundHistory> {
  return fundsControllerGetHistoryV1(id, query);
}

/** Completes a custodian turnover from an approved, settled TURNOVER count sheet. */
export async function turnOverFund(id: string, countSheetId: string, remarks?: string): Promise<Fund> {
  return (await fundsControllerTurnoverV1(id, { countSheetId, ...(remarks ? { remarks } : {}) })).fund;
}

export async function closeFund(id: string, remarks?: string): Promise<Fund> {
  return (await fundsControllerCloseV1(id, remarks ? { remarks } : {})).fund;
}

export async function reassignFundResponsibilityCenter(id: string, responsibilityCenterId: string, reason: string): Promise<Fund> {
  return (await fundsControllerReassignResponsibilityCenterV1(id, { responsibilityCenterId, reason })).fund;
}

export type FundOpening = FundOpeningResponseDto;
export type FundOpeningContainer = FundOpeningContainerResponseDto;
export type FundOpeningCandidate = FundOpeningCandidateResponseDto;
export type FundOpeningStatusAction = UpdateFundOpeningStatusDtoAction;

/** The fund's Existing Fund opening (live or latest) and every earlier one (decision 2026-12-01). */
export async function fetchFundOpening(id: string): Promise<FundOpeningContainer> {
  return fundsControllerGetOpeningV1(id);
}

/** App vouchers the opening can adopt: released, not linked to a fund and not in any replenishment. */
export async function fetchFundOpeningCandidates(id: string): Promise<FundOpeningCandidate[]> {
  return (await fundsControllerFindOpeningCandidatesV1(id)).candidates;
}

export async function saveFundOpening(id: string, payload: SaveFundOpeningDto) {
  return fundsControllerSaveOpeningV1(id, payload);
}

/** Submit, recall or cancel; approval itself is decided in Approval Management. */
export async function setFundOpeningStatus(id: string, action: FundOpeningStatusAction, reason?: string) {
  return fundsControllerUpdateOpeningStatusV1(id, { action, ...(reason ? { reason } : {}) });
}
