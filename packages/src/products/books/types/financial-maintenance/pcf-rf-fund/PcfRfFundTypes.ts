import type { PcfRfCountSheetFundType } from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";

export type { PcfRfFund } from "@gr8books/frontend/products/books/types/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetTypes";

/** Editable fields of a PCF/RF fund. The fund type is fixed once the fund exists. */
export type PcfRfFundDraft = {
  fundType: PcfRfCountSheetFundType;
  fundCode: string;
  fundName: string;
  custodianPartyId: string;
  custodianName: string;
  authorizedAmountText: string;
  location: string;
  remarks: string;
  isActive: boolean;
};

export type PcfRfFundDrawerMode = "add" | "edit" | "view";
