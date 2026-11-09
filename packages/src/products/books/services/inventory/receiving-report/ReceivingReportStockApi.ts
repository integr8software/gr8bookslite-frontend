import { OrvalApiClient } from '@gr8books/frontend/shared/services/api/OrvalApiClient';
import type { ReceivingReportRecord } from '@gr8books/frontend/products/books/types/inventory/receiving-report/ReceivingReportTypes';

export async function approveReceivingReportStock(record: ReceivingReportRecord) {
  if (!record.formValues) throw new Error('Receiving Report lines are unavailable.');
  return OrvalApiClient<{ message: string }>({
    url: `/inventory/receiving-report/${encodeURIComponent(record.id)}/approve-stock`,
    method: 'POST',
    data: {
      documentDate: record.documentDate,
      lines: record.formValues.lines.map((line) => ({
        id: line.id,
        itemCode: line.itemCode,
        warehouse: line.warehouse || record.warehouse,
        quantity: line.rrQty,
      })),
    },
  });
}
