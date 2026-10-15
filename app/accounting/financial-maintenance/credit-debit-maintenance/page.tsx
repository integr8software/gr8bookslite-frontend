import type { Metadata } from "next";
import { CreditDebitMaintenanceListPage } from "@/app/src/products/accounting/ui/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceListPage";

export const metadata: Metadata = { title: "Credit & Debit Maintenance", description: "Maintain credit and debit memo types, purposes, and default accounts." };

export default function Page() { return <CreditDebitMaintenanceListPage />; }
