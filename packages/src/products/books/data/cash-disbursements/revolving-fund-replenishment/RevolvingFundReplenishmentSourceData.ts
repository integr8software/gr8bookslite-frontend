export type RevolvingFundReplenishmentSourceFund = { id?: string; no?: string };

export function getRevolvingFundReplenishmentSourceFunds(
  entries: ReadonlyArray<{ revolvingFundId?: string | null; revolvingFundNo?: string | null }> = [],
): RevolvingFundReplenishmentSourceFund[] {
  const funds = new Map<string, RevolvingFundReplenishmentSourceFund>();
  for (const entry of entries) {
    const id = entry.revolvingFundId?.trim() || undefined;
    const no = entry.revolvingFundNo?.trim() || undefined;
    const key = id ?? no?.toLowerCase();
    if (key && !funds.has(key)) funds.set(key, { id, no });
  }
  return Array.from(funds.values());
}
