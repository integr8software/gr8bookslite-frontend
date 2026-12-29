import { z } from "zod";
import {
  AccountLevelLabels,
  AccountLevels,
  AccountTypeLabels,
  AccountTypes,
} from "@gr8books/frontend/products/books/constants/financial-setup/chart-of-accounts/ChartOfAccountsConstants";
import { getCodeLength, SegmentDigitLimits } from "@gr8books/frontend/products/books/data/financial-setup/chart-of-accounts/ChartOfAccountsCodeFormat";
import type { ChartOfAccountsSettings } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsCodeSettingsTypes";
import type {
  AccountLevel,
  AccountType,
  ChartAccount,
  ChartAccountFormValues,
  ChartOfAccountsFormProps,
} from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";

const RequiredStringSchema = z.string().trim().min(1);
const ChartOfAccountsAccountInformationSchema = z.object({
  accountType: RequiredStringSchema,
  statementSection: RequiredStringSchema.max(250),
  parentId: z.string().nullable(),
  accountNumber: RequiredStringSchema,
  accountTitle: RequiredStringSchema.max(250),
  accountLevel: RequiredStringSchema,
  normalBalance: RequiredStringSchema,
  status: RequiredStringSchema,
  description: z.string().trim().max(500),
  reportAlias: z.string().trim().max(250),
});

export function getDuplicateAccountTitleError(accounts: ChartAccount[], values: ChartAccountFormValues, account: ChartAccount | null) {
  const accountTitle = normalizeAccountTitle(values.accountTitle);

  if (!accountTitle || !values.parentId) {
    return undefined;
  }

  const duplicateAccount = flattenAccountTree(accounts).find(
    (item) => item.id !== account?.id && item.parentId === values.parentId && normalizeAccountTitle(item.accountTitle) === accountTitle,
  );

  return duplicateAccount ? "An account with this title already exists under the selected parent." : undefined;
}

export function getTitleUsedInChartError(accounts: ChartAccount[], values: ChartAccountFormValues, account: ChartAccount | null) {
  const accountTitle = normalizeAccountTitle(values.accountTitle);
  if (!accountTitle) return undefined;
  const used = flattenAccountTree(accounts).find((item) => item.id !== account?.id && normalizeAccountTitle(item.accountTitle) === accountTitle);
  return used ? `An account titled ${used.accountTitle} already exists (${used.accountNumber}). Use it, or change the title.` : undefined;
}

export function isAccountInformationIncomplete(props: ChartOfAccountsFormProps) {
  return !validateChartAccountInformation(props).success;
}

function validateChartAccountInformation(props: ChartOfAccountsFormProps) {
  const schema = ChartOfAccountsAccountInformationSchema.superRefine((values, ctx) => {
    if (values.accountLevel !== "MAJOR" && !values.parentId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Parent account is required.",
        path: ["parentId"],
      });
    }

    if (!props.availableAccountLevels.includes(values.accountLevel as AccountLevel)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Select an available account level.",
        path: ["accountLevel"],
      });
    }

    if (props.accountCodeError) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: props.accountCodeError,
        path: ["accountNumber"],
      });
    }

    if (props.accountTitleError) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: props.accountTitleError,
        path: ["accountTitle"],
      });
    }
  });

  return schema.safeParse(props.values);
}

function flattenAccountTree(accounts: ChartAccount[]): ChartAccount[] {
  return accounts.flatMap((account) => [account, ...flattenAccountTree(account.children ?? [])]);
}

function normalizeAccountTitle(value: string) {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

const maskCharacter = (char: string) => (char === "9" ? "\\d" : char === "A" ? "[A-Za-z]" : char.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&"));
const codePatternRegex = (mask: string) => new RegExp(`^${[...mask].map(maskCharacter).join("")}$`);

export function codeFitsPatterns(code: string, masks: readonly string[] | undefined) {
  return !masks?.length || masks.some((mask) => codePatternRegex(mask).test(code));
}

export function getTypedAccountCodeError(code: string, settings: ChartOfAccountsSettings, accountLevel?: AccountLevel) {
  if (!code) return undefined;
  if (settings.codeMode === "CUSTOM") {
    const masks = accountLevel ? settings.codePatterns[accountLevel] : undefined;
    return codeFitsPatterns(code, masks) ? undefined : `Follow ${masks?.join(" or ")} (9 = digit, A = letter).`;
  }
  const length = getCodeLength(settings);
  return /^\d+$/.test(code) && code.length === length ? undefined : `Use a ${length}-digit code.`;
}

export function getChartOfAccountsSettingsError(settings: ChartOfAccountsSettings) {
  for (const level of AccountLevels) {
    const digits = settings.segmentDigits[level];
    const { min, max } = SegmentDigitLimits[level];
    if (!Number.isInteger(digits) || digits < min || digits > max) return `${AccountLevelLabels[level]} must have ${min} to ${max} digits.`;
  }

  const majorMax = 10 ** settings.segmentDigits.MAJOR - 1;
  const owners = new Map<number, AccountType>();
  for (const type of AccountTypes) {
    const prefixes = settings.typePrefixes[type];
    if (prefixes.length === 0) return `Set at least one Major Account number for ${AccountTypeLabels[type]}.`;
    for (const prefix of prefixes) {
      if (!Number.isInteger(prefix) || prefix < 1 || prefix > majorMax) return `${AccountTypeLabels[type]} Major Account numbers must be from 1 to ${majorMax}.`;
      const owner = owners.get(prefix);
      if (owner) return `Major Account number ${prefix} is used by both ${AccountTypeLabels[owner]} and ${AccountTypeLabels[type]}.`;
      owners.set(prefix, type);
    }
  }

  const sub1Max = 10 ** settings.segmentDigits.SUB1 - 1;
  for (const group of settings.subGroups) {
    if (!group.name.trim()) return "Every sub-group needs a name.";
    if (!(group.from >= 1 && group.to <= sub1Max && group.from <= group.to)) {
      return `Sub-group ${group.name} must use numbers from 1 to ${sub1Max}, with From not above To.`;
    }
    const overlap = settings.subGroups.find(
      (other) => other !== group && other.accountType === group.accountType && other.from <= group.to && group.from <= other.to,
    );
    if (overlap) return `Sub-groups ${group.name} and ${overlap.name} overlap.`;
  }

  for (const level of AccountLevels) {
    const masks = settings.codePatterns[level] ?? [];
    if (masks.length > MaxCodePatternsPerLevel) return `${AccountLevelLabels[level]} can have at most ${MaxCodePatternsPerLevel} code patterns.`;
    const bad = masks.find((mask) => !/^\S{1,20}$/.test(mask));
    if (bad !== undefined) return `Code pattern ${bad} for ${AccountLevelLabels[level]} must be 1 to 20 characters without spaces.`;
  }

  return undefined;
}

const MaxCodePatternsPerLevel = 5;
