import type { SetupRecordItem } from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";
import type { PostingAccountLookupOption } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsLookupTypes";

const PurchaseSide = /\b(purchases?|suppliers?|vendors?)\b/i;
const Discount = /\bdiscounts?\b/i;
/** Revenue reductions a credit memo posts to. */
const CreditMemo = /\b(discounts?|rebates?|refunds?|allowances?|(sales?|service|customer|goods) returns?|returns? (and|&|from))\b/i;
/** Charges billed on top of an invoice, which a debit memo posts to. */
const DebitMemo =
  /\b(freight|delivery|shipping|handling|penalt(y|ies)|surcharges?|late (payment )?(charges?|fees?)|finance charges?|interest|(service|bank|miscellaneous|other) charges?)\b/i;
/** Interest a bank pays the company is not charged to a customer. */
const BankInterest = /\binterest\b.*\b(banks?|deposits?|savings|placements?)\b|\b(banks?|deposits?|savings|placements?)\b.*\binterest\b/i;
const EmployeeAdvance =
  /\bcash advances?\b|\badvances?\b.*\b(employees?|officers?|staff|personnel|directors?)\b|\b(employees?|officers?|staff|personnel|directors?)\b.*\badvances?\b/i;

/** Same rule as the backend's recordNameFromTitle: the part after the last " - "; the full title when two rows would share a name. */
function withNames(accounts: readonly PostingAccountLookupOption[]) {
  const shortName = (title: string) => title.split(" - ").at(-1)?.trim() || title.trim();
  const count = new Map<string, number>();
  for (const { accountTitle } of accounts) {
    const key = shortName(accountTitle).toLowerCase();
    count.set(key, (count.get(key) ?? 0) + 1);
  }
  return accounts.map((account) => {
    const short = shortName(account.accountTitle);
    return { account, name: count.get(short.toLowerCase()) === 1 ? short : account.accountTitle.trim() };
  });
}

/**
 * Own chart: Credit and Debit Types, Cash Advance Types and Discounts come from the company's own posting accounts, never from the
 * default lists (user decision 2026-12-22). A list with no matching account starts empty. Keys use the account id, so edits stay on
 * their row when the chart changes.
 */
export function toChartRecordItems(accounts: readonly PostingAccountLookupOption[], employeeAdvanceAccountId?: string): SetupRecordItem[] {
  const ofType = (type: string) => accounts.filter((account) => account.accountType === type);
  const revenue = ofType("REVENUE");
  const salesSide = revenue.filter((account) => !PurchaseSide.test(account.accountTitle));
  // The account's nature is not used: uploaded charts often have it wrong, which would turn every sales account into a credit memo type.
  const isCredit = (account: PostingAccountLookupOption) => CreditMemo.test(account.accountTitle);
  const row = (
    kind: SetupRecordItem["kind"],
    list: string,
    { account, name }: ReturnType<typeof withNames>[number],
    fields: Partial<SetupRecordItem> = {},
  ): SetupRecordItem => ({
    key: `coa:${list}:${account.accountId}`,
    kind,
    name,
    accountId: account.accountId,
    selected: true,
    source: "suggested",
    accountSource: "suggested",
    ...fields,
  });
  const discountRow = (discountType: "SALES" | "PURCHASES") => (item: ReturnType<typeof withNames>[number]) =>
    // The chart has no rate, so a discount starts unticked at 0 and the user sets the ones the company gives.
    row("discounts", discountType, item, { discountType, valueType: "PERCENTAGE", value: 0, selected: false });

  return [
    ...withNames(salesSide.filter(isCredit)).map((item) =>
      row("creditDebitTypes", "CREDIT", item, { memoKind: "CREDIT", description: `Reduces what the customer owes: ${item.name}` }),
    ),
    ...withNames(
      salesSide.filter((account) => !isCredit(account) && DebitMemo.test(account.accountTitle) && !BankInterest.test(account.accountTitle)),
    ).map((item) => row("creditDebitTypes", "DEBIT", item, { memoKind: "DEBIT", description: `Adds to what the customer owes: ${item.name}` })),
    ...withNames(
      ofType("ASSET").filter(
        (account) =>
          account.accountId === employeeAdvanceAccountId ||
          (EmployeeAdvance.test(account.accountTitle) && !/\b(suppliers?|vendors?|customers?)\b/i.test(account.accountTitle)),
      ),
    ).map((item) => row("cashAdvanceTypes", "ADVANCE", item)),
    ...withNames(salesSide.filter((account) => Discount.test(account.accountTitle))).map(discountRow("SALES")),
    ...withNames(ofType("EXPENSE").filter((account) => Discount.test(account.accountTitle) && PurchaseSide.test(account.accountTitle))).map(
      discountRow("PURCHASES"),
    ),
  ];
}
