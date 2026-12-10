import { z } from "zod";
import type {
  AccountLevel,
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
  accountName: RequiredStringSchema.max(250),
  accountLevel: RequiredStringSchema,
  normalBalance: RequiredStringSchema,
  status: RequiredStringSchema,
  description: z.string().trim().max(500),
  reportAlias: z.string().trim().max(250),
});

export function getDuplicateAccountNameError(accounts: ChartAccount[], values: ChartAccountFormValues, account: ChartAccount | null) {
  const accountName = normalizeAccountTitle(values.accountName);

  if (!accountName || !values.parentId) {
    return undefined;
  }

  const duplicateAccount = flattenAccountTree(accounts).find(
    (item) => item.id !== account?.id && item.parentId === values.parentId && normalizeAccountTitle(item.accountName) === accountName,
  );

  return duplicateAccount ? "An account with this title already exists under the selected parent." : undefined;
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

    if (props.accountNameError) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: props.accountNameError,
        path: ["accountName"],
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
