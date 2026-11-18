import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { mapServiceToQuotationOption } from "@gr8books/frontend/products/books/data/sales/sales-quotation-services/SalesQuotationServicesData";
import { fetchServicesMaintenanceOptions } from "@gr8books/frontend/products/books/services/financial-maintenance/services-maintenance/ServicesMaintenanceApi";
import { ServicesMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/services-maintenance/ServicesMaintenanceQueryKeys";
import { ServiceMaintenanceOptionResponseDtoStatus } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";

/** Active "Sale of Service" records from Services Maintenance, shaped for the quotation entry grid. */
export function useSalesQuotationServiceOptions() {
	const accessToken = useAppStore((state) => state.accessToken);
	const { data: profile } = useAuthProfileQuery({ accessToken });
	const companyId = profile?.activeCompanyId ?? null;
	const query = useQuery({
		queryKey: ServicesMaintenanceQueryKeys.options(companyId, "Sales"),
		queryFn: () => fetchServicesMaintenanceOptions("Sales"),
		enabled: Boolean(companyId),
		retry: false,
	});
	return useMemo(
		() => (query.data ?? []).filter((service) => service.status === ServiceMaintenanceOptionResponseDtoStatus.ACTIVE).map(mapServiceToQuotationOption),
		[query.data],
	);
}
