export type CashVoucherSettingsAccount = {
  accountId: string;
  accountCode: string;
  accountTitle: string;
};

export type CashVoucherSettings = {
  defaultCashAccount: CashVoucherSettingsAccount | null;
};
