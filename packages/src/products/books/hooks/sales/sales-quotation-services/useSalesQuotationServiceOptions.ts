import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { mapServiceToQuotationOption } from "@gr8books/frontend/products/books/data/sales/sales-quotation-services/SalesQuotationServicesData";
import { fetchServicesOptions } from "@gr8books/frontend/products/books/services/financial-setup/services/ServicesApi";
import { ServicesQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/services/ServicesQueryKeys";
import { ServiceMaintenanceOptionResponseDtoStatus } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

/** Active "Sale of Service" records from Services, shaped for the quotation entry grid. */
export function useSalesQuotationServiceOptions() {
	const accessToken = useAppStore((state) => state.accessToken);
	const { data: profile } = useAuthProfileQuery({ accessToken });
	const companyId = profile?.activeCompanyId ?? null;
	const query = useQuery({
		queryKey: ServicesQueryKeys.options(companyId, "Sales"),
		queryFn: () => fetchServicesOptions("Sales"),
		enabled: Boolean(companyId),
		retry: false,
	});
	return useMemo(
		() => (query.data ?? []).filter((service) => service.status === ServiceMaintenanceOptionResponseDtoStatus.ACTIVE).map(mapServiceToQuotationOption),
		[query.data],
	);
}
