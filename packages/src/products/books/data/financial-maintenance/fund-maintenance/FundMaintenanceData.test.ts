import assert from "node:assert/strict";
import test from "node:test";
import {
  applyFundCustodian,
  createFundDraft,
  isFundFundingLocked,
} from "@gr8books/frontend/products/books/data/financial-maintenance/fund-maintenance/FundMaintenanceData";
import type { Fund } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";

const accounting = { partyId: "21", name: "Ana Reyes", defaultResponsibilityCenterId: "31", defaultResponsibilityCenterName: "Accounting" };

test("selecting a custodian fills the fund responsibility center from the employee", () => {
  const draft = applyFundCustodian(createFundDraft(undefined, "PHP"), accounting);
  assert.equal(draft.custodianPartyId, "21");
  assert.equal(draft.responsibilityCenterId, "31");
  assert.equal(draft.responsibilityCenterName, "Accounting");
});

test("an employee without a responsibility center leaves the fund center for manual choice", () => {
  const draft = applyFundCustodian(createFundDraft(undefined, "PHP"), { partyId: "22", name: "Ben Cruz" });
  assert.equal(draft.custodianPartyId, "22");
  assert.equal(draft.responsibilityCenterId, "");
});

test("an employee without a responsibility center never blanks a center already chosen", () => {
  const picked = { ...createFundDraft(undefined, "PHP"), responsibilityCenterId: "40", responsibilityCenterName: "IT" };
  const draft = applyFundCustodian(picked, { partyId: "22", name: "Ben Cruz" });
  assert.equal(draft.custodianPartyId, "22");
  assert.equal(draft.responsibilityCenterId, "40");
  assert.equal(draft.responsibilityCenterName, "IT");
});

test("a custodian with a default center replaces a manually picked center", () => {
  const picked = { ...createFundDraft(undefined, "PHP"), responsibilityCenterId: "40", responsibilityCenterName: "IT" };
  const draft = applyFundCustodian(picked, accounting);
  assert.equal(draft.custodianPartyId, "21");
  assert.equal(draft.responsibilityCenterId, "31");
  assert.equal(draft.responsibilityCenterName, "Accounting");
});

test("a saved fund maps its account code and title and follows the new custodian's center", () => {
  const record = {
    classification: "PETTY_CASH",
    fundName: "Head Office Petty Cash",
    status: "PENDING_FUNDING",
    currencyCode: "PHP",
    custodian: { id: "21", code: "EMP-1", name: "Ana Reyes" },
    responsibilityCenter: { id: "50", code: "ADM", name: "Administration" },
    fundAccount: { id: "41", code: "1010", title: "Petty Cash Fund" },
    remarks: "",
  } as unknown as Fund;
  const saved = createFundDraft(record, "PHP");
  assert.equal(saved.fundAccountCode, "1010");
  assert.equal(saved.fundAccountTitle, "Petty Cash Fund");
  assert.equal(applyFundCustodian(saved, { ...accounting, partyId: "23" }).responsibilityCenterId, "31");
  assert.equal(applyFundCustodian(saved, { partyId: "24", name: "Cara Lim" }).responsibilityCenterId, "50");
  assert.equal(isFundFundingLocked(record), false);
  assert.equal(isFundFundingLocked({ ...record, status: "ACTIVE" }), true);
});
