import assert from 'node:assert/strict';
import test from 'node:test';
import { validateChartAccountImportRows } from './ChartsOfAccountsImportValidation.ts';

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
  assert.equal(validateChartAccountImportRows(rows, [])[1].errors.parentAccount, undefined);
  assert.match(validateChartAccountImportRows(rows, [], new Set([0]))[1].errors.parentAccount, /Parent must exist/);
});

test('bank details require the separate Bank Accounts flow', () => {
  const rows = [
    row(),
    row({ accountName: 'Cash in Bank', sourceAccountCode: '1010000000', accountLevel: 'SUB1', parentAccount: '1000000000' }),
    row({ accountName: '', sourceAccountCode: '1010000001', accountLevel: 'SPECIFIC', parentAccount: '1010000000', isPostingAccount: 'Yes' }),
  ];
  const errors = validateChartAccountImportRows(rows, [])[2].errors;
  assert.match(errors.accountName, /required/);
  assert.equal(errors.bankName, undefined);
  const bankErrors = validateChartAccountImportRows([
    row({ accountName: 'Cash at Bank', bankName: 'Example Bank' }),
  ], [])[0].errors;
  assert.match(bankErrors.bankName, /Bank Accounts/);
});

test('default PHP currency does not turn a non-bank account into a bank account', () => {
  assert.deepEqual(validateChartAccountImportRows([row({ currency: 'PHP' })], [])[0].errors, {});
  assert.match(validateChartAccountImportRows([row({ currency: 'PHP', currencyExchangeRate: 'PHP' })], [])[0].errors.currencyExchangeRate, /nonnegative exchange rate/);
});

test('an invalid level has a concise error without a premature parent error', () => {
  const errors = validateChartAccountImportRows([row({ accountLevel: '', parentAccount: '' })], [])[0].errors;
  assert.equal(errors.accountLevel, 'Select a valid account level.');
  assert.equal(errors.parentAccount, undefined);
});
