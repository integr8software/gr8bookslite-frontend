import { z } from "zod";
import type { EmployeeCashAdvanceLimit } from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitApi";
import type { EmployeeLimitImport } from "@gr8books/frontend/products/books/types/financial-maintenance/cash-advance-employee-limit/CashAdvanceEmployeeLimitTypes";
import { CashAdvanceLimitTextSchema } from "@gr8books/frontend/products/books/validations/financial-maintenance/CashAdvanceLimitValidation";

export const CashAdvanceEmployeeLimitImportSchema = z.object({
  code: z.string().trim().min(1, "Employee Code is required"),
  limit: CashAdvanceLimitTextSchema,
});

type ImportRowResult = { values: string[]; value?: EmployeeLimitImport; error?: string };

export function validateEmployeeLimitImportRows(rows: string[][], employees: EmployeeCashAdvanceLimit[]): ImportRowResult[] {
  const seenEmployeeIds = new Set<string>();
  const findEmployee = (code: string) => employees.find((item) => item.code.toLowerCase() === code.toLowerCase());
  const schema = CashAdvanceEmployeeLimitImportSchema.superRefine((data, context) => {
    if (!data.code) return;
    const employee = findEmployee(data.code);
    if (!employee) {
      context.addIssue({ code: "custom", path: ["code"], message: `Employee Code ${data.code} was not found.` });
    } else if (seenEmployeeIds.has(employee.id)) {
      context.addIssue({ code: "custom", path: ["code"], message: "Duplicate employee in this import." });
    }
  });

  return rows.map((values) => {
    const parsed = schema.safeParse({ code: values[0] ?? "", limit: values[1] ?? "" });
    if (!parsed.success) {
      return { values, error: parsed.error.issues[0]?.message };
    }

    const employee = findEmployee(parsed.data.code);
    if (!employee) return { values, error: `Employee Code ${parsed.data.code} was not found.` };
    seenEmployeeIds.add(employee.id);
    return { values, value: { employee, limit: parsed.data.limit } };
  });
}
