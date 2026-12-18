export const ApproverSetupImportFields = ["approvers", "condition", "type", "status", "levelName", "level", "moduleScope", "validUntil"] as const;
export type ApproverSetupImportField = (typeof ApproverSetupImportFields)[number];

export const ApproverSetupImportColumns: Array<{ id: ApproverSetupImportField; label: string; aliases: string[] }> = [
  { id: "approvers", label: "Approvers", aliases: ["approver", "approver names", "approver email", "users", "user", "email"] },
  { id: "condition", label: "Approver Condition", aliases: ["condition", "approval condition"] },
  { id: "type", label: "Type", aliases: ["assignment type", "approver type"] },
  { id: "status", label: "Status", aliases: ["coverage status"] },
  { id: "levelName", label: "Level Name", aliases: ["stage name", "level title"] },
  { id: "level", label: "Level", aliases: ["sequence", "level number", "stage", "order"] },
  { id: "moduleScope", label: "Module Scope", aliases: ["module", "module code", "module name", "scope"] },
  { id: "validUntil", label: "Valid Until", aliases: ["effective to", "expiry date", "expiration date", "end date"] },
];
