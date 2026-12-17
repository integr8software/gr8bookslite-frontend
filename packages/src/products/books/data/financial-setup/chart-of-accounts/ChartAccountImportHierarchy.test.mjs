import assert from 'node:assert/strict';
import test from 'node:test';
import { inferChartAccountImportLevels, inferChartAccountImportParents, normalizeChartAccountImportLevel, uniqueChartAccountImportRows } from './ChartAccountImportHierarchy.ts';

test('a repeated source account code keeps only the first uploaded row', () => {
  const rows = [
    { sourceAccountCode: '1000', accountName: 'First' },
    { sourceAccountCode: ' 1000 ', accountName: 'Second' },
    { sourceAccountCode: '2000', accountName: 'Third' },
    { sourceAccountCode: '', accountName: 'No code' },
    { sourceAccountCode: '', accountName: 'Another without code' },
  ];
  assert.deepEqual(uniqueChartAccountImportRows(rows).map((row) => row.accountName), ['First', 'Third', 'No code', 'Another without code']);
});

test('a repeated account name keeps the first uploaded account even with a different code', () => {
  const rows = [
    { sourceAccountCode: '1010000000', accountName: 'Cash in Bank', parentAccount: '' },
    { sourceAccountCode: '1020000000', accountName: ' cash   IN bank ', parentAccount: '' },
    { sourceAccountCode: '1030000000', accountName: 'Other Cash', parentAccount: '' },
  ];
  assert.deepEqual(uniqueChartAccountImportRows(rows).map((row) => row.sourceAccountCode), ['1010000000', '1030000000']);
});

test('children of a skipped duplicate account point to the retained first account', () => {
  const rows = [
    { sourceAccountCode: '2010000000', accountName: 'Current Liabilities', parentAccount: '' },
    { sourceAccountCode: '2010001000', accountName: 'Accounts Payables', parentAccount: '2010000000' },
    { sourceAccountCode: '2010002000', accountName: ' accounts   payables ', parentAccount: '2010000000' },
    { sourceAccountCode: '2010002001', accountName: 'Trade Payables', parentAccount: '2010002000' },
    { sourceAccountCode: '2010002002', accountName: 'Other Payables', parentAccount: ' accounts   payables ' },
  ];
  const unique = uniqueChartAccountImportRows(rows);
  assert.deepEqual(unique.map((row) => row.accountName), ['Current Liabilities', 'Accounts Payables', 'Trade Payables', 'Other Payables']);
  assert.deepEqual(unique.slice(2).map((row) => row.parentAccount), ['2010001000', '2010001000']);
});

test('blank names and codes stay for validation instead of being silently skipped', () => {
  const rows = [
    { sourceAccountCode: '', accountName: '', parentAccount: '' },
    { sourceAccountCode: '', accountName: '', parentAccount: '' },
  ];
  assert.equal(uniqueChartAccountImportRows(rows).length, 2);
});

test('AccountGroup labels from the reference spreadsheet resolve to account levels', () => {
  assert.equal(normalizeChartAccountImportLevel('ASSETS'), 'MAJOR');
  assert.equal(normalizeChartAccountImportLevel('Account Sub Type'), 'SUB1');
  assert.equal(normalizeChartAccountImportLevel('Main Account'), 'SUB1');
  assert.equal(normalizeChartAccountImportLevel('Main Acct'), 'SUB1');
  assert.equal(normalizeChartAccountImportLevel('Category'), 'SUB2');
  assert.equal(normalizeChartAccountImportLevel('Sub Category'), 'SUB3');
  assert.equal(normalizeChartAccountImportLevel('Sub Account'), 'SPECIFIC');
});

test('ordered grouping rows supply parents without replacing explicit parent references', () => {
  const rows = [
    { accountName: 'ASSETS', sourceAccountCode: '1000000', accountLevel: 'MAJOR', parentAccount: '', accountType: 'ASSET', isPostingAccount: 'No' },
    { accountName: 'CURRENT ASSETS', sourceAccountCode: '1100000', accountLevel: 'SUB1', parentAccount: '', accountType: 'ASSET', isPostingAccount: 'No' },
    { accountName: 'Cash', sourceAccountCode: '1101000', accountLevel: 'SPECIFIC', parentAccount: '', accountType: 'ASSET', isPostingAccount: 'Yes' },
    { accountName: 'Cash Equivalents', sourceAccountCode: '1110000', accountLevel: 'SUB2', parentAccount: '', accountType: 'ASSET', isPostingAccount: 'No' },
    { accountName: 'Petty Cash', sourceAccountCode: '1110010', accountLevel: 'SPECIFIC', parentAccount: '', accountType: 'ASSET', isPostingAccount: 'Yes' },
    { accountName: 'Special Cash', sourceAccountCode: '1110020', accountLevel: 'SPECIFIC', parentAccount: '1100000', accountType: 'ASSET', isPostingAccount: 'Yes' },
  ];
  const inferred = inferChartAccountImportParents(rows);
  assert.deepEqual(inferred.map((row) => row.parentAccount), ['', '1000000', '1100000', '1100000', '1110000', '1100000']);
});

test('Income Statement specifics inherit the nearest earlier Revenue or Expense major', () => {
  const rows = [
    { accountName: 'Revenues', sourceAccountCode: '4000000', accountLevel: 'MAJOR', parentAccount: '', accountType: 'REVENUE', isPostingAccount: 'No' },
    { accountName: 'Service Revenues', sourceAccountCode: '4000010', accountLevel: 'SPECIFIC', parentAccount: '', accountType: 'REVENUE', isPostingAccount: 'Yes' },
    { accountName: 'Other Revenues', sourceAccountCode: '4000020', accountLevel: 'SPECIFIC', parentAccount: '', accountType: 'REVENUE', isPostingAccount: 'Yes' },
    { accountName: 'Expenses', sourceAccountCode: '5000000', accountLevel: 'MAJOR', parentAccount: '', accountType: 'EXPENSE', isPostingAccount: 'No' },
    { accountName: 'Rent Expense', sourceAccountCode: '5000010', accountLevel: 'SPECIFIC', parentAccount: '', accountType: 'EXPENSE', isPostingAccount: 'Yes' },
  ];
  assert.deepEqual(inferChartAccountImportParents(rows).map((row) => row.parentAccount), ['', '4000000', '4000000', '', '5000000']);
});

test('Specific accounts inherit a Major when no matching Sub account exists', () => {
  const rows = [
    { accountName: 'Assets', sourceAccountCode: '1000000', accountLevel: 'MAJOR', parentAccount: '', accountType: 'ASSET', isPostingAccount: 'No' },
    { accountName: 'Cash', sourceAccountCode: '1000010', accountLevel: 'SPECIFIC', parentAccount: '', accountType: 'ASSET', isPostingAccount: 'Yes' },
    { accountName: 'Stock Holders Equity', sourceAccountCode: '3000000', accountLevel: 'MAJOR', parentAccount: '', accountType: 'EQUITY', isPostingAccount: 'No' },
    { accountName: 'Capital Stock', sourceAccountCode: '3100000', accountLevel: 'SPECIFIC', parentAccount: '', accountType: 'EQUITY', isPostingAccount: 'Yes' },
    { accountName: 'Retained Earnings', sourceAccountCode: '3200000', accountLevel: 'SPECIFIC', parentAccount: '', accountType: 'EQUITY', isPostingAccount: 'Yes' },
  ];
  assert.deepEqual(inferChartAccountImportParents(rows).map((row) => row.parentAccount), ['', '1000000', '', '3000000', '3000000']);
});

test('a matching Sub account remains the parent instead of the Major', () => {
  const rows = [
    { accountName: 'Assets', sourceAccountCode: '1000000', accountLevel: 'MAJOR', parentAccount: '', accountType: 'ASSET', isPostingAccount: 'No' },
    { accountName: 'Current Assets', sourceAccountCode: '1100000', accountLevel: 'SUB1', parentAccount: '', accountType: 'ASSET', isPostingAccount: 'No' },
    { accountName: 'Cash', sourceAccountCode: '1100010', accountLevel: 'SPECIFIC', parentAccount: '', accountType: 'ASSET', isPostingAccount: 'Yes' },
  ];
  assert.equal(inferChartAccountImportParents(rows)[2].parentAccount, '1100000');
});

test('blank levels are inferred from seven-digit source codes before parent tagging', () => {
  const rows = [
    { accountName: 'ASSETS', sourceAccountCode: '1000000', accountLevel: '', parentAccount: '', accountType: 'ASSET', isPostingAccount: 'No' },
    { accountName: 'CURRENT ASSETS', sourceAccountCode: '1100000', accountLevel: '', parentAccount: '', accountType: 'ASSET', isPostingAccount: 'No' },
    { accountName: 'Cash and Cash Equivalents', sourceAccountCode: '1110000', accountLevel: '', parentAccount: '', accountType: 'ASSET', isPostingAccount: 'No' },
    { accountName: 'Cash on Hand', sourceAccountCode: '1110020', accountLevel: '', parentAccount: '', accountType: 'ASSET', isPostingAccount: 'Yes' },
    { accountName: 'Revenues', sourceAccountCode: '4000000', accountLevel: '', parentAccount: '', accountType: 'REVENUE', isPostingAccount: 'No' },
    { accountName: 'Service Revenues', sourceAccountCode: '4000010', accountLevel: '', parentAccount: '', accountType: 'REVENUE', isPostingAccount: 'Yes' },
  ];
  const inferred = inferChartAccountImportParents(inferChartAccountImportLevels(rows));
  assert.deepEqual(inferred.map((row) => row.accountLevel), ['MAJOR', 'SUB1', 'SUB2', 'SPECIFIC', 'MAJOR', 'SPECIFIC']);
  assert.deepEqual(inferred.map((row) => row.parentAccount), ['', '1000000', '1100000', '1110000', '', '4000000']);
});

test('blank levels use ten-digit source codes or an explicit parent and grouping flag', () => {
  const rows = [
    { accountName: 'Assets', sourceAccountCode: '1000000000', accountLevel: '', parentAccount: '', accountType: 'ASSET', isPostingAccount: 'No' },
    { accountName: 'Current Assets', sourceAccountCode: '', accountLevel: '', parentAccount: '1000000000', accountType: 'ASSET', isPostingAccount: 'No' },
    { accountName: 'Cash', sourceAccountCode: '1010000001', accountLevel: '', parentAccount: 'Current Assets', accountType: 'ASSET', isPostingAccount: 'Yes' },
  ];
  assert.deepEqual(inferChartAccountImportLevels(rows).map((row) => row.accountLevel), ['MAJOR', 'SUB1', 'SPECIFIC']);
});

test('a supplied level is preserved and an ambiguous blank level stays open for review', () => {
  const rows = [
    { accountName: 'Assets', sourceAccountCode: '1000000', accountLevel: 'MAJOR', parentAccount: '', accountType: 'ASSET', isPostingAccount: 'No' },
    { accountName: 'Unclear Group', sourceAccountCode: '', accountLevel: '', parentAccount: '', accountType: 'ASSET', isPostingAccount: '' },
  ];
  assert.deepEqual(inferChartAccountImportLevels(rows).map((row) => row.accountLevel), ['MAJOR', '']);
});

test('an explicit parent with only one allowed child level supplies that level', () => {
  const rows = [
    { accountName: 'Assets', sourceAccountCode: '', accountLevel: 'MAJOR', parentAccount: '', accountType: 'ASSET', isPostingAccount: 'No' },
    { accountName: 'Current Assets', sourceAccountCode: '', accountLevel: '', parentAccount: 'Assets', accountType: 'ASSET', isPostingAccount: '' },
    { accountName: 'Cash Category', sourceAccountCode: '', accountLevel: 'SUB2', parentAccount: 'Current Assets', accountType: 'ASSET', isPostingAccount: 'No' },
    { accountName: 'Cash', sourceAccountCode: '', accountLevel: 'SUB3', parentAccount: 'Cash Category', accountType: 'ASSET', isPostingAccount: 'No' },
    { accountName: 'Petty Cash', sourceAccountCode: '', accountLevel: '', parentAccount: 'Cash', accountType: 'ASSET', isPostingAccount: '' },
  ];
  assert.deepEqual(inferChartAccountImportLevels(rows).map((row) => row.accountLevel), ['MAJOR', 'SUB1', 'SUB2', 'SUB3', 'SPECIFIC']);
});

test('a Balance Sheet SUB3 without a SUB2 inherits its SUB1 parent and its posting children inherit it', () => {
  const rows = [
    { accountName: 'Liabilities', sourceAccountCode: '2000000000', accountLevel: 'MAJOR', parentAccount: '', accountType: 'LIABILITY', isPostingAccount: 'No' },
    { accountName: 'Current Liabilities', sourceAccountCode: '2010000000', accountLevel: 'SUB1', parentAccount: '', accountType: 'LIABILITY', isPostingAccount: 'No' },
    { accountName: 'Accounts Payables', sourceAccountCode: '2010001000', accountLevel: 'SUB3', parentAccount: '', accountType: 'LIABILITY', isPostingAccount: 'No' },
    { accountName: 'Accounts Payable - Trade', sourceAccountCode: '2010001001', accountLevel: 'SPECIFIC', parentAccount: '', accountType: 'LIABILITY', isPostingAccount: 'Yes' },
  ];
  assert.deepEqual(inferChartAccountImportParents(rows).map((row) => row.parentAccount), ['', '2000000000', '2010000000', '2010001000']);
});

test('source-code ancestry wins over a nearer grouping row in another branch', () => {
  const rows = [
    { accountName: 'Revenues', sourceAccountCode: '4000000000', accountLevel: 'MAJOR', parentAccount: '', accountType: 'REVENUE', isPostingAccount: 'No' },
    { accountName: 'Service Revenue', sourceAccountCode: '4010000000', accountLevel: 'SUB1', parentAccount: '', accountType: 'REVENUE', isPostingAccount: 'No' },
    { accountName: 'Other Revenue', sourceAccountCode: '4020000000', accountLevel: 'SUB1', parentAccount: '', accountType: 'REVENUE', isPostingAccount: 'No' },
    { accountName: 'Service Fees', sourceAccountCode: '4010001000', accountLevel: 'SUB3', parentAccount: '', accountType: 'REVENUE', isPostingAccount: 'No' },
  ];
  assert.equal(inferChartAccountImportParents(rows)[3].parentAccount, '4010000000');
});
