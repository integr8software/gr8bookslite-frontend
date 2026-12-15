import type { FundReference } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import type {
  PcfRfCountPurpose,
  PcfRfCountSheetFundType,
  PcfRfCountSheetRecord,
} from "@gr8books/frontend/products/books/types/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetTypes";

/** A chat choice for the count sheet flow; `href` is the page it opens, `reply` what the chat says. */
export type PcfRfCountSheetAssistantAction = { label: string; value: string; href: string; reply: string };

export const NewCountSheetActionValue = "__new_count__";

// Same value as PcfRfTurnoverCountPurpose; kept local so this pure helper has no runtime imports.
const TurnoverPurpose = "TURNOVER" satisfies PcfRfCountPurpose;

/** Shown per group so the chat stays short; the list page has the rest. */
const ShownSheetLimit = 3;

export const PcfRfCountPurposeChoices: { purpose: PcfRfCountPurpose; label: string; description: string }[] = [
  { purpose: "REGULAR", label: "Regular", description: "a scheduled count" },
  { purpose: "SURPRISE", label: "Surprise", description: "an unannounced count" },
  { purpose: TurnoverPurpose, label: "Turnover", description: "the fund passes to a new custodian" },
  { purpose: "CLOSURE", label: "Closure", description: "the final count of a closing fund" },
];

/**
 * Purposes the server accepts for the fund's status: Closure only for a fund being closed, Turnover only for an active
 * or suspended fund (backend `pcf-rf-count-sheet.service.ts`). A closing fund is counted for Closure.
 */
export function getAllowedCountPurposes(fundStatus: string): PcfRfCountPurpose[] {
  if (fundStatus === "FOR_CLOSURE") return ["CLOSURE"];
  return ["REGULAR", "SURPRISE", TurnoverPurpose];
}

export function createCountSheetAddLink(
  countSheetHref: string,
  values: { fundType: PcfRfCountSheetFundType; fundId: string; countPurpose: PcfRfCountPurpose; incomingCustodianPartyId?: string },
) {
  const query = new URLSearchParams({ fundType: values.fundType, fundId: values.fundId, countPurpose: values.countPurpose });
  if (values.countPurpose === TurnoverPurpose && values.incomingCustodianPartyId) query.set("incomingCustodianPartyId", values.incomingCustodianPartyId);
  return `${countSheetHref}/add?${query}`;
}

/** The fund's sheets that still need someone: finish, approve, fix or settle. Each opens the sheet's view page. */
export function describeCountSheetFollowUps(
  fund: FundReference,
  sheets: PcfRfCountSheetRecord[],
  options: { canCreate: boolean; countSheetHref: string; money: (value: number) => string },
): { message: string; actions: PcfRfCountSheetAssistantAction[] } {
  const ofFund = sheets.filter((sheet, index) => sheet.fundId === fund.id && sheets.findIndex((other) => other.id === sheet.id) === index);
  const number = (sheet: PcfRfCountSheetRecord) => sheet.sheetNo || sheet.temporarySheetNo || "Draft";
  // Drafts and disapproved sheets are finished on the edit page; the rest are reviewed or settled on the view page.
  const open = (sheet: PcfRfCountSheetRecord, verb: string, reply: string, page: "edit" | "view" = "view"): PcfRfCountSheetAssistantAction => ({
    label: `${verb} ${number(sheet)}`,
    value: `__open_count_sheet_${sheet.id}__`,
    href: `${options.countSheetHref}/${page}/${sheet.id}`,
    reply: `I’ll open ${number(sheet)}. ${reply}`,
  });
  const drafts = ofFund.filter((sheet) => sheet.status === "DRAFT");
  const forApproval = ofFund.filter((sheet) => sheet.status === "FOR_APPROVAL");
  const disapproved = ofFund.filter((sheet) => sheet.status === "DISAPPROVED");
  // Only an approved count is settled; its variance is posted through the settlement documents.
  const toSettle = ofFund.filter(
    (sheet) => sheet.status === "APPROVED" && (sheet.settlementStatus === "UNSETTLED" || sheet.settlementStatus === "PARTIAL"),
  );

  const isClosing = fund.status === "FOR_CLOSURE";
  const lines = [
    `${fund.fundName} (${fund.fundCode}), custodian ${fund.custodian.name}.`,
    ...(isClosing ? ["Closure is in progress: the final count uses the Closure purpose."] : []),
  ];
  const actions: PcfRfCountSheetAssistantAction[] = [];
  const list = (records: PcfRfCountSheetRecord[]) => records.map(number).join(", ");
  if (drafts.length) {
    lines.push(`Draft count sheets to finish and submit: ${list(drafts)}.`);
    actions.push(...drafts.slice(0, ShownSheetLimit).map((sheet) => open(sheet, "Finish", "Complete the count and submit it.", "edit")));
  }
  if (forApproval.length) {
    lines.push(`Waiting for approval: ${list(forApproval)}.`);
    actions.push(...forApproval.slice(0, ShownSheetLimit).map((sheet) => open(sheet, "Review", "Approve or disapprove it there if you are the approver.")));
  }
  if (disapproved.length) {
    lines.push(`Disapproved, to correct and resubmit: ${list(disapproved)}.`);
    actions.push(...disapproved.slice(0, ShownSheetLimit).map((sheet) => open(sheet, "Correct", "Fix the count and submit it again.", "edit")));
  }
  if (toSettle.length) {
    lines.push(
      `Shortage or overage not settled yet: ${toSettle
        .map((sheet) => `${number(sheet)} (${sheet.countResult === "OVERAGE" ? "overage" : "shortage"} ${options.money(Math.abs(sheet.overShortAmount))}${sheet.settlementStatus === "PARTIAL" ? ", partly settled" : ""})`)
        .join(", ")}.`,
    );
    actions.push(...toSettle.slice(0, ShownSheetLimit).map((sheet) => open(sheet, "Settle", "Use its settlement actions to post the shortage or overage.")));
  }
  if (!drafts.length && !forApproval.length && !disapproved.length && !toSettle.length) lines.push("No count sheet of this fund needs action.");
  if (options.canCreate) {
    actions.unshift({ label: isClosing ? "Final closure count" : "New count", value: NewCountSheetActionValue, href: "", reply: "" });
  } else {
    lines.push("You don’t have access to create PCF/RF Count Sheets.");
  }
  return { message: lines.join("\n\n"), actions };
}
