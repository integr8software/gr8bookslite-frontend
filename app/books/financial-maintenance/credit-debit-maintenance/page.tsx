import type { Metadata } from "next";
import { CreditDebitMaintenanceListPage } from "@gr8books/frontend/products/books/ui/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceListPage";

export const metadata: Metadata = { title: "Credit & Debit Maintenance", description: "Maintain credit and debit memo types, purposes, and default accounts." };

export default function Page() { return <CreditDebitMaintenanceListPage />; }
