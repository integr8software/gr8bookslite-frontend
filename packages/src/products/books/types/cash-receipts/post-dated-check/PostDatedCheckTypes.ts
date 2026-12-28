import type {
  PostDatedCheckDetailResponseDto,
  PostDatedCheckMonitoringRowResponseDto,
  PostDatedCheckResponseDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export type {
  PostDatedCheckNumberSuggestionResponseDto as PostDatedCheckNumbering,
  PostDatedCheckPartyResponseDto as PostDatedCheckParty,
  PostDatedCheckPermissionsResponseDto as PostDatedCheckPermissions,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

export type PostDatedCheckDetail = PostDatedCheckDetailResponseDto;
export type PostDatedCheckEntryColumnId = "pdcDate" | "pdcBank" | "pdcNo" | "amount" | "referenceNo";
export type PostDatedCheckRecord = PostDatedCheckResponseDto;
export type PostDatedCheckStatus = PostDatedCheckRecord["status"];
export type PostDatedCheckType = PostDatedCheckRecord["type"];
export type PostDatedCheckFormValues = Pick<
  PostDatedCheckRecord,
  "registryNo" | "registryDate" | "partyId" | "partyCode" | "partyName" | "type" | "remarks" | "details"
>;
export type PostDatedCheckFormErrors = Partial<Record<"registryNo" | "registryDate" | "partyId" | "type" | "details", string>> & {
  detailErrors?: Record<string, Partial<Record<"pdcDate" | "pdcBank" | "pdcNo" | "referenceNo" | "amount", string>>>;
};

export type PostDatedCheckActionMode = "add" | "edit" | "view";
export type PostDatedCheckActionScope = {
  key: string;
  mode: PostDatedCheckActionMode;
  recordId: string;
  companyId?: number | null;
  branchId?: number | null;
};

export type PostDatedCheckMonitorStatus = "Not Yet Due" | "Due Soon" | "Matured" | "Released";
export type PostDatedCheckMonitorFilter = "all" | "On Hand" | "Not Yet Due" | "Due Soon" | "Matured" | "Released";
export type PostDatedCheckMonitorCheck = PostDatedCheckMonitoringRowResponseDto;
export type PostDatedCheckMonitorRow = PostDatedCheckMonitorCheck & { daysToMaturity: number; status: PostDatedCheckMonitorStatus };
export type PostDatedCheckMonitorTotal = { count: number; amount: number };
export type PostDatedCheckMonitorSummary = Record<
  "total" | "onHand" | "notYetDue" | "dueSoon" | "matured" | "released",
  PostDatedCheckMonitorTotal
>;
