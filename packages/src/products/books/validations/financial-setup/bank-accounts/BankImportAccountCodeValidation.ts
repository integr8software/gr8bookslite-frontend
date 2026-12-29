export function getBankImportAccountCodeError(
  value: string,
  activePostingCodes?: ReadonlySet<string>,
  lookupFailed = false,
): string | null {
  const code = value.trim();
  if (!code) return "Enter an existing posting account code.";
  if (lookupFailed) return "Could not verify account code. Retry loading posting accounts.";
  if (!activePostingCodes) return "Checking existing posting accounts.";
  if (!activePostingCodes.has(code)) return `Account code ${code} does not exist as an active posting account. Enter another code.`;
  return null;
}
