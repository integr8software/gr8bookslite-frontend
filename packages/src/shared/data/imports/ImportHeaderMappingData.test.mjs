import assert from 'node:assert/strict';
import test from 'node:test';
import { createImportHeaderSource, mapImportSourceToCsv, setImportSourceHeader, suggestImportHeaderMapping } from './ImportHeaderMappingCore.ts';
import { parseClipboardRows } from '../../utils/clipboard.util.ts';
import { BankImportHeaderAliases } from '../../../products/books/constants/financial-setup/bank-accounts/BankImportHeaderAliases.ts';

test('maps reordered source columns into the destination template', () => {
  const fields = ['Name', 'Description', 'Status'];
  const source = createImportHeaderSource('items.csv', [['Status', 'Name', 'Extra'], ['Active', 'A, B', 'ignored']], fields);
  assert.deepEqual(source.mapping, ['Status', 'Name', null]);
  assert.equal(mapImportSourceToCsv(source, fields), '"Name","Description","Status"\n"A, B","","Active"');
});

test('headerless one-row files retain the first row as data', () => {
  const fields = ['Name', 'Description'];
  const source = setImportSourceHeader(createImportHeaderSource('items.tsv', [['First', 'Details']], fields), false, fields);
  assert.equal(mapImportSourceToCsv(source, fields), '"Name","Description"\n"First","Details"');
});

test('Excel clipboard rows enter header mapping before the canonical preview', () => {
  const fields = ['Name', 'Status'];
  const pastedRows = parseClipboardRows('Status\tName\nActive\tProject A');
  const source = createImportHeaderSource('Pasted spreadsheet', pastedRows, fields);
  assert.deepEqual(source.mapping, ['Status', 'Name']);
  assert.equal(mapImportSourceToCsv(source, fields), '"Name","Status"\n"Project A","Active"');
});

test('bank aliases favor specific fields over broad bank keywords', () => {
  const fields = Object.keys(BankImportHeaderAliases);
  const headers = ['Bank Account Code', 'Bank Account No', 'Type', 'Currency Type', 'FX Rate', 'Start No', 'End No'];
  assert.deepEqual(suggestImportHeaderMapping(headers, fields, BankImportHeaderAliases), [
    'Account Code', 'Account Number', 'Account Type', 'Currency', 'Exchange Rate', 'Series Start', 'Series End',
  ]);
});

test('AI suggestions recognize shortened, reordered, and mistyped words', () => {
  const fields = ['Account Code', 'Account Title', 'Description', 'Status'];
  const aliases = { 'Account Title': ['account name'] };
  assert.deepEqual(suggestImportHeaderMapping(['Accnt Code', 'Name of Account', 'Descripton', 'Statuz'], fields, aliases), fields);
});
