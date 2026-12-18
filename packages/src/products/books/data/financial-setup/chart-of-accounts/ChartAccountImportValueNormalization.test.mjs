import assert from 'node:assert/strict';
import test from 'node:test';
import { carryForwardChartAccountImportTypes, normalizeChartAccountImportName, normalizeChartAccountImportStatementSection, normalizeChartAccountImportType } from './ChartAccountImportValueNormalization.ts';

test('account type accepts exact, shortened, misspelled, and embedded words', () => {
  assert.equal(normalizeChartAccountImportType('ASSET'), 'ASSET');
  assert.equal(normalizeChartAccountImportType('Liab'), 'LIABILITY');
  assert.equal(normalizeChartAccountImportType('Asst'), 'ASSET');
  assert.equal(normalizeChartAccountImportType('Non-current Assets'), 'ASSET');
  assert.equal(normalizeChartAccountImportType('Operating Expenses'), 'EXPENSE');
  assert.equal(normalizeChartAccountImportType('Asset and Liability'), 'Asset and Liability');
});

test('statement section accepts common labels without guessing ambiguous text', () => {
  assert.equal(normalizeChartAccountImportStatementSection('Balance Sheet'), 'Balance Sheet');
  assert.equal(normalizeChartAccountImportStatementSection('BS'), 'Balance Sheet');
  assert.equal(normalizeChartAccountImportStatementSection('Statement of Financial Position'), 'Balance Sheet');
  assert.equal(normalizeChartAccountImportStatementSection('Income Stmt'), 'Income Statement');
  assert.equal(normalizeChartAccountImportStatementSection('Income Statment'), 'Income Statement');
  assert.equal(normalizeChartAccountImportStatementSection('Profit & Loss'), 'Income Statement');
  assert.equal(normalizeChartAccountImportStatementSection('P&L'), 'Income Statement');
  assert.equal(normalizeChartAccountImportStatementSection('Balance Sheet and Income Statement'), 'Balance Sheet and Income Statement');
});

test('account name preserves words while cleaning spreadsheet whitespace', () => {
  assert.equal(normalizeChartAccountImportName('  Cash\t on   Hand  '), 'Cash on Hand');
});

test('unknown or blank account types inherit the preceding resolved row type', () => {
  const rows = [
    { accountType: normalizeChartAccountImportType('Liabilities') },
    { accountType: normalizeChartAccountImportType('unmapped type') },
    { accountType: normalizeChartAccountImportType('') },
    { accountType: normalizeChartAccountImportType('Revenue') },
    { accountType: normalizeChartAccountImportType('not a type') },
  ];
  assert.deepEqual(carryForwardChartAccountImportTypes(rows).map((row) => row.accountType),
    ['LIABILITY', 'LIABILITY', 'LIABILITY', 'REVENUE', 'REVENUE']);
});

test('the first unrecognized account type remains visible for review', () => {
  const rows = [{ accountType: 'unknown' }, { accountType: '' }, { accountType: 'ASSET' }];
  assert.deepEqual(carryForwardChartAccountImportTypes(rows).map((row) => row.accountType), ['unknown', '', 'ASSET']);
});
