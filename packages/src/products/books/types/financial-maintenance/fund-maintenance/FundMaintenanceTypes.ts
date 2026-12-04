import type {
  FundMaintenanceResponseDtoAccountingMethod,
  FundMaintenanceResponseDtoClassification,
  FundMaintenanceResponseDtoStatus,
  FundOpeningItemDtoSourceType,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type { ModuleFileAttachment } from "@gr8books/frontend/shared/types/module/ModuleFileAttachmentTypes";

export type FundClassification = FundMaintenanceResponseDtoClassification;
export type FundStatus = FundMaintenanceResponseDtoStatus;
export type FundAccountingMethod = FundMaintenanceResponseDtoAccountingMethod;

/** Editable fund values. Ids are what the API saves; codes and names keep the dropdowns showing a saved choice. */
export type FundDraft = {
  classification: FundClassification;
  accountingMethod: FundAccountingMethod;
  fundName: string;
  custodianPartyId: string;
  custodianName: string;
  responsibilityCenterId: string;
  responsibilityCenterName: string;
  responsibilityCenterOverridden?: boolean;
  fundAccountId: string;
  fundAccountCode: string;
  fundAccountTitle: string;
  /** Credited when a count sheet overage is recognized (Dr Fund / Cr Cash Over). */
  cashOverAccountId?: string;
  cashOverAccountCode?: string;
  cashOverAccountTitle?: string;
  cashShortAccountId?: string;
  cashShortAccountCode?: string;
  cashShortAccountTitle?: string;
  projectId: string;
  projectName: string;
  currencyCode: string;
  remarks: string;
};

export type FundCustodianChoice = {
  partyId: string;
  name: string;
  defaultResponsibilityCenterId?: string | null;
  defaultResponsibilityCenterName?: string | null;
};

/** One outstanding historical voucher of an Existing Fund opening (amounts are typed text until saved). */
export type FundOpeningItemDraft = {
  key: string;
  sourceType: FundOpeningItemDtoSourceType;
  /** APP_VOUCHER: the adopted PCV/RF. */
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
  /** `YYYY-MM-DDTHH:mm`, Asia/Manila. */
  openingCutoffAt: string;
  authorizedAmount: string;
  cashAmount: string;
  remarks: string;
  attachments: ModuleFileAttachment[];
  items: FundOpeningItemDraft[];
};
