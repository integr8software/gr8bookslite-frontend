import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export type BankAccountFormat = {
  name: string;
  aliases: readonly string[];
  digits: number;
  groups: readonly number[];
};

export const BankAccountFormats: readonly BankAccountFormat[] = [
  { name: "BDO Unibank", aliases: ["BDO", "Banco de Oro"], digits: 12, groups: [4, 4, 4] },
  { name: "BPI", aliases: ["Bank of the Philippine Islands"], digits: 10, groups: [4, 4, 2] },
  { name: "Metrobank", aliases: ["Metropolitan Bank", "Metropolitan Bank and Trust Company", "MBTC"], digits: 13, groups: [3, 1, 8, 1] },
  { name: "Land Bank of the Philippines", aliases: ["Landbank", "LBP"], digits: 10, groups: [4, 4, 2] },
  { name: "PNB", aliases: ["Philippine National Bank"], digits: 12, groups: [4, 4, 4] },
  { name: "Security Bank", aliases: ["Security Bank Corporation", "SBC"], digits: 13, groups: [4, 4, 5] },
  { name: "UnionBank", aliases: ["Union Bank", "Union Bank of the Philippines", "UBP"], digits: 12, groups: [4, 4, 4] },
  { name: "China Bank", aliases: ["Chinabank", "China Banking Corporation"], digits: 10, groups: [3, 3, 4] },
  { name: "RCBC", aliases: ["Rizal Commercial Banking Corporation"], digits: 10, groups: [4, 4, 2] },
  { name: "EastWest Bank", aliases: ["EastWest", "East West Bank", "EWB"], digits: 12, groups: [4, 4, 4] },
  { name: "DBP", aliases: ["Development Bank of the Philippines"], digits: 10, groups: [4, 4, 2] },
  { name: "PSBank", aliases: ["PS Bank", "Philippine Savings Bank"], digits: 12, groups: [3, 3, 6] },
];

export const BankOtherOptionValue = "__other__";
export const BankOtherMaxDigits = 20;
export const BankOtherDashGroupSize = 4;

export const BankNameOptions: AppAdvancedDropdownOption[] = [
  ...BankAccountFormats.map((format) => ({
    description: `${format.digits}-digit account number`,
    name: format.name,
    value: format.name,
  })),
  { description: "Type the bank name", name: "Other", value: BankOtherOptionValue },
];
