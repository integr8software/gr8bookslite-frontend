import type { ChartAccountImportField } from '@gr8books/frontend/products/books/constants/financial-maintenance/charts-of-accounts/ChartsOfAccountsImportConstants';

export type SavedChartAccountImportMapping = {
  id: string;
  name: string;
  columns: Array<{ header: string; field: ChartAccountImportField }>;
  rows: string[][];
  hasHeader: boolean;
};
