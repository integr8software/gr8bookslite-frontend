/** The Responsibility Center a receipt copied from this invoice starts with: set only when every line uses the same one. */
export function getSharedResponsibilityCenter(lines: readonly { responsibilityCenter?: string | null }[] | undefined) {
  const centers = (lines ?? []).map((line) => line.responsibilityCenter?.trim() ?? "");

  return centers.length && centers.every((center) => center === centers[0]) ? centers[0] : "";
}
