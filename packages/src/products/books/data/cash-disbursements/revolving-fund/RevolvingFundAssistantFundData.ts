import { getRevolvingFundViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund/RevolvingFundConstants";
import {
  getRevolvingFundReplenishmentViewLink,
  RevolvingFundReplenishmentAddLink,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import type { FundProcessConfig } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashAssistantFundData";

/** The Revolving Fund process for the AI Assistant: RF vouchers replenished by RFRs, paid through CV/DV. */
export const RevolvingFundProcess: FundProcessConfig = {
  fundType: "REVOLVING_FUND",
  processLabel: "Revolving Fund Process",
  fundLabel: "revolving fund",
  voucherCode: "RF",
  voucherLabel: "Revolving Fund",
  replenishmentCode: "RFR",
  replenishmentLabel: "Revolving Fund Replenishment",
  getVoucherViewLink: getRevolvingFundViewLink,
  getReplenishmentViewLink: getRevolvingFundReplenishmentViewLink,
  replenishmentAddLink: RevolvingFundReplenishmentAddLink,
  voucherSourceKeys: ["sourceRfId", "sourceRfNo"],
  replenishmentSourceKeys: ["sourceRfrId", "sourceRfrNo"],
};
