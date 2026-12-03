import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { fetchServicesMaintenanceOptions } from "@gr8books/frontend/products/books/services/financial-maintenance/services-maintenance/ServicesMaintenanceApi";
import { ServicesMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/services-maintenance/ServicesMaintenanceQueryKeys";
import { ServiceMaintenanceOptionResponseDtoStatus } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

/** Active "Sale of Service" records from Services Maintenance, including each service's revenue account. */
export function useServiceInvoiceServices() {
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
		() => (query.data ?? []).filter((service) => service.status === ServiceMaintenanceOptionResponseDtoStatus.ACTIVE),
		[query.data],
	);
}

/** Service line dropdown options (value = service name). */
export function useServiceInvoiceServiceOptions(): AppAdvancedDropdownOption[] {
	const services = useServiceInvoiceServices();
	return useMemo(() => services.map((service) => ({ name: service.serviceName, value: service.serviceName })), [services]);
}
