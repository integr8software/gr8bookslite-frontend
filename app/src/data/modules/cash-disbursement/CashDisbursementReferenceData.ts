const ReferencePrefixes = new Set(["APV", "ATS", "CA", "JV", "PCR", "PCV", "PO", "RF", "RFR"]);

export function parseCashDisbursementReference(moduleRefNo: string, sourceModule?: string) {
  const separator = moduleRefNo.indexOf(":");
  const prefix = separator > 0 ? moduleRefNo.slice(0, separator).toUpperCase() : "";
  const recognizedPrefix = ReferencePrefixes.has(prefix);
  const number = recognizedPrefix ? moduleRefNo.slice(separator + 1).trim() : moduleRefNo.trim();
  const isCashAdvance = prefix === "CA" ||
    (!recognizedPrefix && sourceModule === "Cash Advance" && /^CA-/i.test(number));

  return {
    displayRefNo: recognizedPrefix ? number : undefined,
    cashAdvanceNumber: isCashAdvance ? number : undefined,
    replenishmentNumber: prefix === "PCR" ? number : undefined,
  };
}
