import type { EmployeeCashAdvanceLimit } from "@gr8books/frontend/products/books/services/financial-setup/cash-advance-employee-limit/CashAdvanceEmployeeLimitApi";

export type EmployeeLimitImport = { employee: EmployeeCashAdvanceLimit; limit: number | null };
