export function normalizeProjectImportStatus(value: string) {
  const normalized = value.trim().toLowerCase();
  if (!normalized || ["active", "yes", "true", "1"].includes(normalized)) return "Active";
  if (["inactive", "no", "false", "0"].includes(normalized)) return "Inactive";
  return value.trim();
}

export function normalizeProjectImportBudget(value: string) {
  return value.trim().replace(/,/g, "");
}
