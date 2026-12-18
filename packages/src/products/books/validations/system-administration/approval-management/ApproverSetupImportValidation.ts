import { z } from "zod";
import { ApproverAssignmentTypeOptions, ApproverConditionOptions, ApproverCoverageStatusOptions, ApproverLevelOptions } from "@gr8books/frontend/products/books/constants/system-administration/user-management/approver-setup/ApproverSetupConstants";
import { normalizeApproverImportText, type ApproverSetupImportRow } from "@gr8books/frontend/products/books/data/approval-management/ApproverSetupImportData";
import type { ApproverAssignmentType, ApproverCondition, ApproverCoverageStatus, ApproverSetupModuleOption, ApproverSetupRecord, ApproverSetupUser } from "@gr8books/frontend/products/books/types/system-administration/user-management/approver-setup/ApproverSetupTypes";
import { getApproverSelectionError, normalizeSelectedApproverIds } from "@gr8books/frontend/products/books/validations/system-administration/user-management/approver-setup/ApproverSetupValidation";
import type { CreateApproverSetupDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

const levelNameSchema = z.string().trim().min(1, "Level Name is required.");
const dateSchema = z.iso.date();
const match = <T extends string>(value: string, options: readonly T[]): T | undefined => options.find((option) => normalizeApproverImportText(option) === normalizeApproverImportText(value));

export type ValidatedApproverSetupImportRow = ApproverSetupImportRow & { error: string; payload?: CreateApproverSetupDto; matchedUsers: ApproverSetupUser[]; suggestedUsers: ApproverSetupUser[]; unmatchedApprover?: string; matchedModule?: ApproverSetupModuleOption };

const normalizeEmail = (value: string) => value.trim().toLowerCase();

function findUser(value: string, users: ApproverSetupUser[]) {
  const matches = users.filter((user) => value.includes("@")
    ? normalizeEmail(user.email) === normalizeEmail(value)
    : normalizeApproverImportText(user.name) === normalizeApproverImportText(value));
  return matches.length === 1 ? matches[0] : undefined;
}

function suggestUsers(value: string, users: ApproverSetupUser[]) {
  const query = normalizeApproverImportText(value.split("@")[0]);
  if (query.length < 2) return [];
  return users.filter((user) => [user.email.split("@")[0], user.name]
    .some((candidate) => normalizeApproverImportText(candidate).includes(query) || query.includes(normalizeApproverImportText(candidate))))
    .slice(0, 3);
}

export function validateApproverSetupImportRows(rows: ApproverSetupImportRow[], records: ApproverSetupRecord[], users: ApproverSetupUser[], modules: ApproverSetupModuleOption[]): ValidatedApproverSetupImportRow[] {
  const seen = new Set(records.map((record) => `${normalizeApproverImportText(record.moduleScope)}|${normalizeApproverImportText(record.assignmentType)}`));
  return rows.map((row) => {
    const values = row.values;
    const condition = match(values.condition || "Any one approver", ApproverConditionOptions) as ApproverCondition | undefined;
    const type = match(values.type || "Level-based", ApproverAssignmentTypeOptions) as ApproverAssignmentType | undefined;
    const status = match(values.status || "Active", ApproverCoverageStatusOptions) as ApproverCoverageStatus | undefined;
    const moduleMatches = modules.filter((module) => [module.code, module.name].some((value) => normalizeApproverImportText(value) === normalizeApproverImportText(values.moduleScope)));
    const matchedModule = moduleMatches.length === 1 ? moduleMatches[0] : undefined;
    const userNames = values.approvers.split(/[;|,\n]+/).map((value) => value.trim()).filter(Boolean);
    const matchedUsers = userNames.flatMap((name) => findUser(name, users) ?? []);
    const unmatched = userNames.find((name) => !findUser(name, users));
    const suggestedUsers = condition !== "All approvers" && unmatched ? suggestUsers(unmatched, users) : [];
    const selectedUserIds = condition ? normalizeSelectedApproverIds(condition, matchedUsers.map((user) => user.id), users) : [];
    const level = values.level.trim() || "1";
    const duplicateKey = `${normalizeApproverImportText(matchedModule?.code ?? values.moduleScope)}|${normalizeApproverImportText(type ?? values.type)}`;
    const existingSetup = records.find((record) => `${normalizeApproverImportText(record.moduleScope)}|${normalizeApproverImportText(record.assignmentType)}` === duplicateKey);
    const existingApprover = condition !== "All approvers" ? matchedUsers.find((user) => existingSetup?.userIds.includes(user.id)) : undefined;
    const error = !condition ? "Choose an existing approver condition."
      : !type ? "Choose an existing assignment type."
      : !status ? "Choose an existing status."
      : !levelNameSchema.safeParse(values.levelName).success ? "Level Name is required."
      : !ApproverLevelOptions.includes(level) ? "Level must be 1, 2, 3, or 4."
      : moduleMatches.length !== 1 ? "Choose one existing module by code or name."
      : condition !== "All approvers" && unmatched ? `No company user matches "${unmatched}". Choose a suggested email or enter an existing user's email.`
      : condition !== "All approvers" && new Set(matchedUsers.map((user) => user.id)).size !== matchedUsers.length ? "The same approver email appears more than once in this row."
      : condition !== "All approvers" && userNames.length !== (condition === "Any one approver" ? 1 : 2) ? "Enter exactly the approvers required by the selected condition."
      : getApproverSelectionError({ assignmentType: type, condition, effectiveFrom: "", effectiveTo: values.validUntil, levelName: values.levelName, moduleScope: matchedModule!.code, sequence: level, status, userIds: selectedUserIds }, users)
      || (type === "Temporary" && !dateSchema.safeParse(values.validUntil).success ? "Temporary approvers need a valid until date (YYYY-MM-DD)." : "")
      || (existingApprover ? `${existingApprover.email} is already an approver for this module and type.` : "")
      || (seen.has(duplicateKey) ? "An approver setup for this module and type already exists." : "");
    if (!error) seen.add(duplicateKey);
    const payload: CreateApproverSetupDto | undefined = !error ? {
      approverCondition: condition!, levelName: values.levelName.trim(), type: type!, status: status!, level: Number(level),
      moduleScope: matchedModule!.code, approverUserIds: selectedUserIds.map(Number),
      validUntil: type === "Temporary" ? values.validUntil : undefined,
    } : undefined;
    return { ...row, error, payload, matchedUsers: condition === "All approvers" ? users.slice(0, selectedUserIds.length) : matchedUsers, suggestedUsers, unmatchedApprover: unmatched, matchedModule };
  });
}
