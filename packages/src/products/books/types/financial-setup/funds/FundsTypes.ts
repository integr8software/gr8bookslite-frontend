import type {
  FundsResponseDtoAccountingMethod,
  FundsResponseDtoClassification,
  FundsResponseDtoStatus,
  FundOpeningItemDtoSourceType,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type { ModuleFileAttachment } from "@gr8books/frontend/shared/types/module/ModuleFileAttachmentTypes";

export type FundClassification = FundsResponseDtoClassification;
export type FundStatus = FundsResponseDtoStatus;
export type FundAccountingMethod = FundsResponseDtoAccountingMethod;

export type FundDraft = {
  classification: FundClassification;
  accountingMethod: FundAccountingMethod;
  fundName: string;
  custodianPartyId: string;
  custodianName: string;
  responsibilityCenterId: string;
  responsibilityCenterName: string;
  responsibilityCenterOverridden?: boolean;
  responsibilityCenterReason?: string;
  fundAccountId: string;
  fundAccountCode: string;
  fundAccountTitle: string;
  cashOverAccountId?: string;
  cashOverAccountCode?: string;
  cashOverAccountTitle?: string;
  cashShortAccountId?: string;
  cashShortAccountCode?: string;
  cashShortAccountTitle?: string;
  projectId: string;
  projectName: string;
  currencyCode: string;
  authorizedLimitAmount: string;
  remarks: string;
};

export type FundCustodianChoice = {
  partyId: string;
  name: string;
  defaultResponsibilityCenterId?: string | null;
  defaultResponsibilityCenterName?: string | null;
};

export type FundOpeningItemDraft = {
  key: string;
  sourceType: FundOpeningItemDtoSourceType;
  voucherId: string;
  voucherNo: string;
  externalReferenceNo: string;
  voucherDate: string;
  supplierName: string;
  description: string;
  grossAmount: string;
  vatAmount: string;
  atcAmount: string;
  netPayableAmount: string;
  remainingAmount: string;
  attachments: ModuleFileAttachment[];
};

export type FundOpeningDraft = {
  openingCutoffAt: string;
  authorizedAmount: string;
  cashAmount: string;
  remarks: string;
  attachments: ModuleFileAttachment[];
  items: FundOpeningItemDraft[];
};
