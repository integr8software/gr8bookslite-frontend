import assert from "node:assert/strict";
import test from "node:test";
import { suggestImportHeaderMapping } from "../../../../shared/data/imports/ImportHeaderMappingCore.ts";
import {
  CashAdvanceTypeImportHeaderAliases,
  DiscountImportHeaderAliases,
  getFinancialSetupImportHeaderField,
  PaymentTermsImportHeaderAliases,
  ResponsibilityCenterImportHeaderAliases,
  ServicesImportHeaderAliases,
} from "./FinancialSetupImportAliases.ts";

test("five financial importers suggest shortened and misspelled headers", () => {
  const cases = [
    { aliases: ServicesImportHeaderAliases, fields: ["Service Name", "Type of Service", "Account Code"], headers: ["Name of Service", "Service Type", "Revenue Account Code"] },
    { aliases: CashAdvanceTypeImportHeaderAliases, fields: ["Name", "Liquidation Term", "Account Code", "Account Title"], headers: ["Cash Advance Type Name", "Liquidaton Term", "Advance Account", "Advance Account Title"] },
    { aliases: DiscountImportHeaderAliases, fields: ["Discount Name", "Discount Type", "Discount Value"], headers: ["Discount Title", "Value Type", "Discount Amount"] },
    { aliases: PaymentTermsImportHeaderAliases, fields: ["Term Name", "Datemode", "Period"], headers: ["Payment Terms", "Date Mode", "Duration"] },
    { aliases: ResponsibilityCenterImportHeaderAliases, fields: ["Name", "Classification", "Type", "Parent Center"], headers: ["Profit Center Name", "Responsibility Center Classification", "Responsibility Center Type", "Parent Responsibility Center Name"] },
  ];
  cases.forEach(({ aliases, fields, headers }) => assert.deepEqual(suggestImportHeaderMapping(headers, fields, aliases), fields));
});

test("canonical preview headers resolve to each module field", () => {
  const labels = ["Service Name", "Type of Service", "Description", "Account Code", "Account Title", "Status"];
  const fields = ["serviceName", "serviceType", "description", "accountCode", "accountTitle", "status"];
  assert.equal(getFinancialSetupImportHeaderField("Account Title", labels, fields, ServicesImportHeaderAliases), "accountTitle");
  assert.equal(getFinancialSetupImportHeaderField("Revenue Account Code", labels, fields, ServicesImportHeaderAliases), "accountCode");
});
