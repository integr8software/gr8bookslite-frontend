import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test from 'node:test';

const sourceRoot = join(dirname(fileURLToPath(import.meta.url)), '../../../../..');
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@gr8books/frontend/')) {
      return nextResolve(pathToFileURL(join(sourceRoot, specifier.slice('@gr8books/frontend/'.length) + '.ts')).href, context);
    }
    return nextResolve(specifier, context);
  },
});

const { validateChartAccountImportRows } = await import('./ChartsOfAccountsImportValidation.ts');

const row = (values = {}) => ({
  accountName: 'Current Assets',
  sourceAccountCode: '1000000000',
  accountLevel: 'MAJOR',
  parentAccount: '',
  accountType: 'ASSET',
  normalBalance: 'DEBIT',
  statementSection: 'Balance Sheet',
  description: '',
  reportAlias: '',
  status: 'Active',
  isPostingAccount: 'No',
  showInReports: 'Yes',
  bankName: '',
  bankAccountNumber: '',
  bankAccountType: '',
  currency: '',
  branch: '',
  currencyExchangeRate: '',
  ...values,
});

test('a child referencing a removed parent row needs review', () => {
  const rows = [row(), row({ accountName: 'Cash', sourceAccountCode: '1010000000', accountLevel: 'SUB1', parentAccount: '1000000000' })];
  assert.equal(validateChartAccountImportRows(rows)[1].errors.parentAccount, undefined);
  assert.match(validateChartAccountImportRows(rows, new Set([0]))[1].errors.parentAccount, /Parent must/);
});

test('Cash in Bank remains a posting Asset; bank columns are outside the chart account form', () => {
  const rows = [
    row(),
    row({ accountName: 'Cash in Bank', sourceAccountCode: '1010000000', accountLevel: 'SUB1', parentAccount: '1000000000' }),
    row({ accountName: '', sourceAccountCode: '1010000001', accountLevel: 'SPECIFIC', parentAccount: '1010000000', isPostingAccount: 'Yes' }),
  ];
  const errors = validateChartAccountImportRows(rows)[2].errors;
  assert.match(errors.accountName, /required/);
  assert.equal(errors.bankName, undefined);
  const bankErrors = validateChartAccountImportRows([row({ accountName: 'Cash at Bank', bankName: 'Example Bank' })])[0].errors;
  assert.equal(bankErrors.bankName, undefined);
});

test('a child must use its parent account type, as in manual Add Account', () => {
  const errors = validateChartAccountImportRows([
    row({ accountType: 'ASSET' }),
    row({ accountName: 'Wrong Type', accountLevel: 'SUB1', parentAccount: '1000000000', accountType: 'EXPENSE' }),
  ])[1].errors;
  assert.match(errors.parentAccount, /same Account Type/);
});

test('a child of an invalid earlier row also needs review', () => {
  const reviews = validateChartAccountImportRows([
    row({ accountName: '', sourceAccountCode: '1000000000' }),
    row({ accountName: 'Cash', sourceAccountCode: '1010000000', accountLevel: 'SUB1', parentAccount: '1000000000' }),
  ]);
  assert.match(reviews[1].errors.parentAccount, /Parent row needs correction/);
});

test('an invalid level has a concise error without a premature parent error', () => {
  const errors = validateChartAccountImportRows([row({ accountLevel: '', parentAccount: '' })])[0].errors;
  assert.equal(errors.accountLevel, 'Select a valid account level.');
  assert.equal(errors.parentAccount, undefined);
});

test('uploaded account codes are required and limited to the stored column width', () => {
  assert.equal(validateChartAccountImportRows([row({ sourceAccountCode: '' })])[0].errors.sourceAccountCode, 'Account Code is required.');
  assert.match(validateChartAccountImportRows([row({ sourceAccountCode: '123456789012345678901' })])[0].errors.sourceAccountCode, /20 characters or less/);
});

test('uploaded Cash on Hand is validated against uploaded parents only', () => {
  const reviews = validateChartAccountImportRows([
    row({ accountName: 'ASSETS', sourceAccountCode: '1000000' }),
    row({ accountName: 'CURRENT ASSETS', sourceAccountCode: '1100000', accountLevel: 'SUB1', parentAccount: '1000000' }),
    row({ accountName: 'Cash and Cash Equivalents', sourceAccountCode: '1110000', accountLevel: 'SUB2', parentAccount: '1100000' }),
    row({ accountName: 'Cash on Hand', sourceAccountCode: '1110020', accountLevel: 'SPECIFIC', parentAccount: '1110000', isPostingAccount: 'Yes' }),
  ]);
  assert.deepEqual(reviews.map((review) => review.errors), [{}, {}, {}, {}]);
});

test('Revenue specifics can use an uploaded Revenue major as parent', () => {
  const reviews = validateChartAccountImportRows([
    row({ accountName: 'Revenues', sourceAccountCode: '4000000', accountType: 'REVENUE', normalBalance: 'CREDIT', statementSection: 'Income Statement' }),
    row({ accountName: 'Service Revenues', sourceAccountCode: '4000010', accountLevel: 'SPECIFIC', parentAccount: '4000000', accountType: 'REVENUE', normalBalance: 'CREDIT', statementSection: 'Income Statement', isPostingAccount: 'Yes' }),
  ]);
  assert.deepEqual(reviews.map((review) => review.errors), [{}, {}]);
});

test('Asset and Equity specifics can use an uploaded Major parent', () => {
  const reviews = validateChartAccountImportRows([
    row({ accountName: 'Assets', sourceAccountCode: '1000000' }),
    row({ accountName: 'Cash', sourceAccountCode: '1000010', accountLevel: 'SPECIFIC', parentAccount: '1000000', isPostingAccount: 'Yes' }),
    row({ accountName: 'Stock Holders Equity', sourceAccountCode: '3000000', accountType: 'EQUITY', normalBalance: 'CREDIT' }),
    row({ accountName: 'Capital Stock', sourceAccountCode: '3100000', accountLevel: 'SPECIFIC', parentAccount: '3000000', accountType: 'EQUITY', normalBalance: 'CREDIT', isPostingAccount: 'Yes' }),
  ]);
  assert.deepEqual(reviews.map((review) => review.errors), [{}, {}, {}, {}]);
});

test('Balance Sheet SUB3 can use an uploaded SUB1 parent when SUB2 is absent', () => {
  const reviews = validateChartAccountImportRows([
    row({ accountName: 'Liabilities', sourceAccountCode: '2000000000', accountType: 'LIABILITY', normalBalance: 'CREDIT' }),
    row({ accountName: 'Current Liabilities', sourceAccountCode: '2010000000', accountLevel: 'SUB1', parentAccount: '2000000000', accountType: 'LIABILITY', normalBalance: 'CREDIT' }),
    row({ accountName: 'Accounts Payables', sourceAccountCode: '2010001000', accountLevel: 'SUB3', parentAccount: '2010000000', accountType: 'LIABILITY', normalBalance: 'CREDIT' }),
    row({ accountName: 'Accounts Payable - Trade', sourceAccountCode: '2010001001', accountLevel: 'SPECIFIC', parentAccount: '2010001000', accountType: 'LIABILITY', normalBalance: 'CREDIT', isPostingAccount: 'Yes' }),
  ]);
  assert.deepEqual(reviews.map((review) => review.errors), [{}, {}, {}, {}]);
});
