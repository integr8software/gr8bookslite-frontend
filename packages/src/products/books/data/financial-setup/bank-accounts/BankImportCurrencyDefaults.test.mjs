import assert from 'node:assert/strict';
import test from 'node:test';
import { getBankImportCurrencyDefaults } from './BankImportCurrencyDefaults.ts';

test('unmapped or blank bank currency and rate default to PHP 1.00', () => {
  assert.deepEqual(getBankImportCurrencyDefaults('', ''), { currencyCode: 'PHP', currencyExchangeRate: '1.00' });
  assert.deepEqual(getBankImportCurrencyDefaults('PHP', '0'), { currencyCode: 'PHP', currencyExchangeRate: '0' });
});

test('foreign bank currency leaves a blank rate for currency lookup', () => {
  assert.deepEqual(getBankImportCurrencyDefaults('USD', ''), { currencyCode: 'USD', currencyExchangeRate: '' });
});
