"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchResponsibilityCenters } from "@gr8books/frontend/products/books/services/financial-setup/responsibility-centers/ResponsibilityCenterApi";
import { ResponsibilityCenterQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/responsibility-centers/ResponsibilityCenterQueryKeys";
import { fetchTermOptions } from "@gr8books/frontend/products/books/services/financial-setup/payment-terms/PaymentTermsApi";
import { PaymentTermsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/payment-terms/PaymentTermsQueryKeys";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export function useBillingMaintenanceOptions({
  responsibilityCenterFallbackOptions,
  termFallbackOptions,
}: {
  responsibilityCenterFallbackOptions: AppAdvancedDropdownOption[];
  termFallbackOptions: AppAdvancedDropdownOption[];
}) {
  const termsQuery = useQuery({
    queryFn: () => fetchTermOptions(),
    queryKey: PaymentTermsQueryKeys.options(),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
  const responsibilityCenterQuery = useQuery({
    queryFn: fetchResponsibilityCenters,
    queryKey: ResponsibilityCenterQueryKeys.centers(),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const termOptions = useMemo(
    () =>
      termsQuery.data
        ? termsQuery.data.terms
            .filter((term) => term.status === "Active")
            .map((term) => ({
              description: [term.period, term.datemode].filter(Boolean).join(" "),
              name: term.name,
              value: term.name,
            }))
        : termFallbackOptions,
    [termFallbackOptions, termsQuery.data],
  );
  const responsibilityCenterOptions = useMemo(
    () =>
      responsibilityCenterQuery.data
        ? responsibilityCenterQuery.data.centers
            .filter((center) => center.status === "Active")
            .map((center) => ({
              label: center.code,
              name: center.name,
              selectedDetails: center.code,
              value: center.code,
            }))
        : responsibilityCenterFallbackOptions,
    [responsibilityCenterFallbackOptions, responsibilityCenterQuery.data],
  );

  return {
    responsibilityCenterOptions,
    termOptions,
  };
}
