import assert from 'node:assert/strict';
import test from 'node:test';
import { suggestImportHeaderMapping } from '../../../../../shared/data/imports/ImportHeaderMappingCore.ts';
import { ChartAccountImportFields, ChartAccountImportHeaderAliases } from './ChartsOfAccountsImportConstants.ts';

test('COA headers suggest exact, shortened, misspelled, and spreadsheet-specific fields', () => {
  const labels = ChartAccountImportFields.map((field) => field.label);
  const aliases = Object.fromEntries(ChartAccountImportFields.map((field) => [field.label, [field.id, ...(ChartAccountImportHeaderAliases[field.id] ?? [])]]));
  const mapping = suggestImportHeaderMapping(
    ['AccountCode', 'Account Titl', 'AccountGroup', 'Accnt Nature', 'Statement Section', 'Class', 'Type', 'ReportAlias', 'OrderNo'],
    labels, aliases,
  );
  assert.deepEqual(mapping, ['Account Code', 'Account Name', 'Account Level', 'Account Nature', 'Statement Section', 'Posting Account', 'Account Type', 'Report Alias', null]);
});

test('common account name, type, and statement headers map to their fields', () => {
  const labels = ChartAccountImportFields.map((field) => field.label);
  const aliases = Object.fromEntries(ChartAccountImportFields.map((field) => [field.label, [field.id, ...(ChartAccountImportHeaderAliases[field.id] ?? [])]]));
  assert.deepEqual(suggestImportHeaderMapping(['GL Acct Name', 'GL Account Type', 'Stmt Sec'], labels, aliases), ['Account Name', 'Account Type', 'Statement Section']);
});
