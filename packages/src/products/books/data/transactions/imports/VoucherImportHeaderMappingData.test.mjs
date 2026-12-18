import assert from "node:assert/strict";
import test from "node:test";
import { suggestVoucherImportMapping } from "./VoucherImportHeaderMappingData.ts";

test("cash and disbursement vouchers map abbreviated, related, and slightly misspelled headers", () => {
  assert.deepEqual(suggestVoucherImportMapping(["Name", "Disb Typ", "Gross Amt", "Partic", "Ref No"]), {
    disbursementType: 1, party: 0, amount: 2, particulars: 3, reference: 4,
  });
  assert.deepEqual(suggestVoucherImportMapping(["Customer Name", "Disbursement Category", "Total Amount", "Narration", "Invoice No"]), {
    disbursementType: 1, party: 0, amount: 2, particulars: 3, reference: 4,
  });
  assert.deepEqual(suggestVoucherImportMapping(["Pary Nme", "Disbursemnt Typ", "Gross Amunt", "Particulrs"]), {
    disbursementType: 1, party: 0, amount: 2, particulars: 3, reference: -1,
  });
});

test("accounts payable maps account title without assigning a party column", () => {
  assert.deepEqual(suggestVoucherImportMapping(["Acct Title", "Gross Amt", "Description"], true), {
    disbursementType: 0, party: -1, amount: 1, particulars: 2, reference: -1,
  });
  assert.deepEqual(suggestVoucherImportMapping(["Account Name", "Total Amount", "Partic"], true), {
    disbursementType: 0, party: -1, amount: 1, particulars: 2, reference: -1,
  });
});
