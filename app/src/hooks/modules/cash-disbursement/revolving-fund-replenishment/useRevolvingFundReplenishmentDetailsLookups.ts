"use client";

import { useMemo } from "react";
import { usePartyLookup } from "@/app/src/hooks/modules/party-management/usePartyLookup";
import type { RevolvingFundReplenishmentFormValues } from "@/app/src/types/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import type { PartyLookupOption } from "@/app/src/types/modules/party-management/PartyLookupTypes";

export type RevolvingFundReplenishmentLookupValues = Pick<
  RevolvingFundReplenishmentFormValues,
  "partyCode" | "partyName"
>;

export function useRevolvingFundReplenishmentDetailsLookups(
  values: RevolvingFundReplenishmentLookupValues,
  search: string = "",
) {
  const trimmedSearch = search.trim();
  const partyQuery = usePartyLookup(
    { detail: "complete", search: trimmedSearch || undefined },
    { staleTime: trimmedSearch ? 0 : undefined },
  );

  const partyOptions = useMemo<PartyLookupOption[]>(() => {
    const options = [...(partyQuery.data ?? [])];
    if (values.partyCode && !options.some((opt) => opt.value === values.partyCode || opt.label === values.partyCode)) {
      options.unshift({
        partyId: values.partyCode,
        partyCode: values.partyCode,
        partyName: values.partyName || values.partyCode,
        name: values.partyName || values.partyCode,
        label: values.partyCode,
        value: values.partyCode,
        description: values.partyName,
      });
    }
    return options;
  }, [partyQuery.data, values.partyCode, values.partyName]);

  return {
    handlePartyLookupOpen: () => {
      void partyQuery.refetch();
    },
    isPartyLookupLoading: partyQuery.isLoading,
    partyOptions,
  };
}
