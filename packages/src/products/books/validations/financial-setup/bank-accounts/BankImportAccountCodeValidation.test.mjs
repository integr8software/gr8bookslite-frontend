import assert from 'node:assert/strict';
import test from 'node:test';
import { getBankImportAccountCodeError } from './BankImportAccountCodeValidation.ts';

test('missing posting account code stays invalid until an existing code is entered', () => {
  const codes = new Set(['1010000001']);
  assert.match(getBankImportAccountCodeError('1010000002', codes), /does not exist/);
  assert.equal(getBankImportAccountCodeError('1010000001', codes), null);
  assert.match(getBankImportAccountCodeError('0', codes), /10-digit/);
});

test('a pending or failed lookup cannot mark a code valid', () => {
  assert.match(getBankImportAccountCodeError('1010000001'), /Checking/);
  assert.match(getBankImportAccountCodeError('1010000001', undefined, true), /Retry/);
});
