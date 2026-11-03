import { useQuery } from "@tanstack/react-query";
import {
  getMasterModuleSystemSidebar,
  getMasterModuleSystemModules,
  getMasterModuleSystems,
} from "@gr8books/frontend/platform/services/master/module-systems/MasterModuleSystemApi";
import { MasterModuleSystemQueryKeys } from "@gr8books/frontend/platform/services/master/module-systems/MasterModuleSystemQueryKeys";

export function useMasterModuleSystemsQuery() {
  return useQuery({
    queryKey: MasterModuleSystemQueryKeys.lists(),
    queryFn: getMasterModuleSystems,
  });
}

export function useMasterModuleSystemModulesQuery(system?: string) {
  return useQuery({
    queryKey: system && system !== "ALL" ? [...MasterModuleSystemQueryKeys.modules(), system] : MasterModuleSystemQueryKeys.modules(),
    queryFn: () => getMasterModuleSystemModules(system),
  });
}

export function useMasterModuleSystemSidebarQuery(systemId: number | null) {
  return useQuery({
    enabled: systemId !== null,
    queryKey: systemId ? MasterModuleSystemQueryKeys.sidebar(systemId) : MasterModuleSystemQueryKeys.all,
    queryFn: () => getMasterModuleSystemSidebar(systemId!),
  });
}
