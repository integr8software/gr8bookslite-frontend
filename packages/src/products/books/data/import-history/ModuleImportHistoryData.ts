export function importRecordLabel(row: unknown, index: number): string {
  if (!row || typeof row !== "object") return `Row ${index + 1}`;
  const record = row as Record<string, unknown>;
  for (const source of [record.values, record.party, record.service, record.collectionType, record.disbursementType, record.term, record.paymentType, record.discount, record.record, record.item, record]) {
    if (!source || typeof source !== "object") continue;
    const fields = source as Record<string, unknown>;
    for (const key of ["code", "templateName", "projectCode", "itemCode", "workOrderNo", "plateNumber", "name", "projectName", "partyName", "typeName", "serviceName", "accountName", "bankName", "symbol", "description"]) {
      const value = fields[key];
      if (typeof value === "string" && value.trim()) return value.trim().slice(0, 150);
    }
  }
  return `Row ${index + 1}`;
}
