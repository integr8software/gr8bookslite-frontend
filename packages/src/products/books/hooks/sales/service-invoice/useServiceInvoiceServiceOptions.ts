import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { fetchServicesOptions } from "@gr8books/frontend/products/books/services/financial-setup/services/ServicesApi";
import { ServicesQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/services/ServicesQueryKeys";
import { ServiceMaintenanceOptionResponseDtoStatus } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

/** Active "Sale of Service" records with their loading state, for imports that must not check against an empty list. */
export function useServiceInvoiceServicesState() {
	const accessToken = useAppStore((state) => state.accessToken);
	const { data: profile } = useAuthProfileQuery({ accessToken });
	const companyId = profile?.activeCompanyId ?? null;
	const query = useQuery({
		queryKey: ServicesQueryKeys.options(companyId, "Sales"),
		queryFn: () => fetchServicesOptions("Sales"),
		enabled: Boolean(companyId),
		retry: false,
	});
	const services = useMemo(
		() => (query.data ?? []).filter((service) => service.status === ServiceMaintenanceOptionResponseDtoStatus.ACTIVE),
		[query.data],
	);
	return { isError: query.isError && !query.data, isReady: query.data !== undefined, services };
}

/** Active "Sale of Service" records from Services, including each service's revenue account. */
export function useServiceInvoiceServices() {
	return useServiceInvoiceServicesState().services;
}

/** Service line dropdown options (value = service name). */
export function useServiceInvoiceServiceOptions(): AppAdvancedDropdownOption[] {
	const services = useServiceInvoiceServices();
	return useMemo(() => services.map((service) => ({ name: service.serviceName, value: service.serviceName })), [services]);
}
