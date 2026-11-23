"use client";

import {
  pcfRfFundControllerCreateV1,
  pcfRfFundControllerFindAllV1,
  pcfRfFundControllerUpdateStatusV1,
  pcfRfFundControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/pcf-rf-fund/pcf-rf-fund";
import { mapPcfRfFund } from "@gr8books/frontend/products/books/data/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetData";
import type { PcfRfFund } from "@gr8books/frontend/products/books/types/financial-maintenance/pcf-rf-fund/PcfRfFundTypes";
import type { PcfRfFundFormData } from "@gr8books/frontend/products/books/validations/financial-maintenance/pcf-rf-fund/PcfRfFundValidation";

export const PcfRfFundQueryKeys = {
  all: ["pcf-rf-funds"] as const,
  list: (companyId: number | null) => ["pcf-rf-funds", "list", companyId] as const,
};

export async function fetchPcfRfFunds(): Promise<{ records: PcfRfFund[]; canCreate: boolean; canUpdate: boolean }> {
  const response = await pcfRfFundControllerFindAllV1({ limit: 500 });
  return { records: response.records.map(mapPcfRfFund), canCreate: response.permissions.canCreate, canUpdate: response.permissions.canUpdate };
}

/** Creates a fund, or updates one (the fund type is fixed after creation). */
export async function savePcfRfFund(values: PcfRfFundFormData, id?: string): Promise<PcfRfFund> {
  const common = {
    fundCode: values.fundCode,
    fundName: values.fundName,
    custodianPartyId: values.custodianPartyId,
    authorizedAmount: values.authorizedAmount,
    location: values.location,
    remarks: values.remarks,
    isActive: values.isActive,
  };
  return mapPcfRfFund(id ? await pcfRfFundControllerUpdateV1(id, common) : await pcfRfFundControllerCreateV1({ ...common, fundType: values.fundType }));
}

export async function setPcfRfFundActive(id: string, isActive: boolean): Promise<PcfRfFund> {
  return mapPcfRfFund(await pcfRfFundControllerUpdateStatusV1(id, { isActive }));
}
