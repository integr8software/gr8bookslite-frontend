export const ServicesQueryKeys = {
  all: (companyId?: number | null) => ["services", companyId ?? "no-company"] as const,
  services: (companyId?: number | null) => [...ServicesQueryKeys.all(companyId), "services"] as const,
  options: (companyId?: number | null, serviceType?: string | null) =>
    [...ServicesQueryKeys.all(companyId), "options", serviceType ?? "all"] as const,
  accountOptions: (companyId?: number | null) => [...ServicesQueryKeys.all(companyId), "account-options"] as const,
  nextAccountCode: (companyId?: number | null) => [...ServicesQueryKeys.all(companyId), "next-account-code"] as const,
};
