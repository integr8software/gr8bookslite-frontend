import type { Metadata } from "next";
import { CreditDebitTypesListPage } from "@gr8books/frontend/products/books/ui/financial-setup/credit-debit-types/CreditDebitTypesListPage";

export const metadata: Metadata = { title: "Credit & Debit Types", description: "Maintain credit and debit memo types, purposes, and default accounts." };

export default function Page() { return <CreditDebitTypesListPage />; }
