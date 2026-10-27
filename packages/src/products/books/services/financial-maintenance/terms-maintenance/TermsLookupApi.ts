import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type { TermLookupOption, TermLookupQuery } from "@gr8books/frontend/products/books/types/financial-maintenance/terms-maintenance/TermsLookupTypes";

type TermBackendResponse = {
  id: string;
  name: string;
  termType?: string;
  dateMode?: string;
  period?: number;
  downpayment?: number;
  downpaymentType?: "PERCENTAGE" | "AMOUNT";
  status?: string;
  [key: string]: unknown;
};

export async function fetchTermLookupOptions(query: TermLookupQuery = {}): Promise<TermLookupOption[]> {
  const response = await ApiClient.get<{ terms: TermBackendResponse[] }>("/maintenance/terms-maintenance/options", {
    params: query,
  });

  return (response.data.terms ?? []).map(mapTermToLookupOption);
}

function mapTermToLookupOption(term: TermBackendResponse): TermLookupOption {
  return {
    ...term,
    name: term.name,
    label: term.name,
    value: term.id,
    termType: term.termType as TermLookupOption["termType"],
    description: term.period !== undefined ? `${term.period} ${term.dateMode ?? ""}`.trim() : term.name,
    termId: term.id,
    downpayment: Number(term.downpayment ?? 0),
    downpaymentType: term.downpaymentType === "AMOUNT" ? "AMOUNT" : "PERCENTAGE",
  };
}
