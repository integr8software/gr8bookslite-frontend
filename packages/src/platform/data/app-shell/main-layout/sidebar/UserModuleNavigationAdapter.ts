import type {
  MainAccessAction,
  MainAccessKey,
  MainIconName,
  MainNavigationItem,
  MainNavigationSection,
} from "@gr8books/frontend/platform/types/app-shell/MainLayoutDomainTypes";
import {
  getModuleRoute,
  MainModuleCatalogSections,
  MODULE_ROUTE_FALLBACK,
  MODULE_ROUTE_MAP,
} from "@gr8books/frontend/products/books/data/navigation/ModuleCatalogData";
import type { AuthUserModuleItem } from "@gr8books/frontend/platform/types/auth/AuthTypes";

// Maps the backend sidebar payload (user modules) to frontend navigation.
// Routes and access keys come from the frontend module catalog by module code, so a
// new module only needs entries in `ModuleCatalogData.ts`, not a branch here.

const DefaultAccessKey: MainAccessKey = "settings";
const DefaultSectionIcon: MainIconName = "settings";

// Access key for backend sections (and top-level links) that have no catalog module.
const SectionAccessKeys: Record<string, MainAccessKey> = {
  dashboard: "dashboard",
  maintenance: "maintenance.chartOfAccounts",
  "financial-setup": "maintenance.chartOfAccounts",
  "item-management": "maintenance.item",
  "parties": "maintenance.party",
  "project-maintenance": "maintenance.project",
  "warehouse-management": "maintenance.warehouse",
  "delivery-vehicle-management": "maintenance.deliveryVehicle",
  "cash-receipts": "cashReceipt",
  "cash-disbursements": "cashDisbursement",
  "accounts-payable": "accountsPayable",
  "general-journal": "generalJournal",
  sales: "sales",
  inventory: "inventory",
  purchasing: "purchasing",
  others: "fixedAsset",
  "system-administration": "settings",
  "approval-management": "maintenance.approval",
};

const SectionIcons = new Set<MainIconName>([
  "asset",
  "cashIn",
  "cashOut",
  "dashboard",
  "inventory",
  "journal",
  "maintenance",
  "payable",
  "purchasing",
  "sales",
  "settings",
]);

type ModuleSubpage = {
  key: string;
  label: string;
  path: string;
  iconName: string;
};

// Frontend pages that sit under one backend module code. They share the module's permission.
const ModuleSubpages: Record<string, ModuleSubpage[]> = {
  AM: [
    { key: "system-administration-approval-setup", label: "Approver Setup", path: "", iconName: "shieldCheck" },
    {
      key: "system-administration-approval-transactions",
      label: "Approval Transactions",
      path: "/approval-transactions",
      iconName: "clipboardCheck",
    },
  ],
};

const ModuleAccessKeys = collectModuleAccessKeys(MainModuleCatalogSections);

// Catalog module routes, longest first, so a nested module route wins over a parent route.
const ModuleRoutes: string[] = [...new Set<string>(Object.values(MODULE_ROUTE_MAP))].sort(
  (left, right) => right.length - left.length,
);

/**
 * Whether the user's permitted modules (backend sidebar payload for the active branch) cover the module that owns
 * this URL. A URL that no catalog module owns is not module-gated. Typing a module URL directly is denied the
 * same way as a hidden sidebar link; the backend must still enforce the module permission on its APIs.
 */
export function CanAccessModuleRoute(pathname: string, items: AuthUserModuleItem[]) {
  const ownerRoute = ModuleRoutes.find((route) => pathname === route || pathname.startsWith(`${route}/`));

  if (!ownerRoute) {
    return true;
  }

  return collectPermittedModuleRoutes(items).has(ownerRoute);
}

function collectPermittedModuleRoutes(items: AuthUserModuleItem[]) {
  const routes = new Set<string>();
  const visit = (item: AuthUserModuleItem) => {
    if (item.itemType === "LINK" && item.moduleCode) routes.add(getModuleRoute(toModuleCode(item.moduleCode)));
    item.children.forEach(visit);
  };
  items.forEach(visit);
  return routes;
}

export function MapUserModulesToNavigation(items: AuthUserModuleItem[]): MainNavigationSection[] {
  // The backend appends a fallback link for entitled modules missing from the sidebar template; a module with
  // no page would link to /not-found, so it is left out.
  return items
    .filter((item) => item.itemType !== "LINK" || getModuleRoute(toModuleCode(item.moduleCode)) !== MODULE_ROUTE_FALLBACK)
    .map(mapSection);
}

function mapSection(item: AuthUserModuleItem): MainNavigationSection {
  const isSection = item.itemType === "SECTION";
  const accessKey =
    SectionAccessKeys[item.key] ?? (isSection ? undefined : getModuleAccessKey(item)) ?? DefaultAccessKey;
  const section = {
    title: item.label,
    icon: SectionIcons.has(item.iconName as MainIconName) ? (item.iconName as MainIconName) : DefaultSectionIcon,
    iconName: item.iconName,
    accessKey,
  };

  if (isSection) {
    return { ...section, key: item.key, items: item.children.map((child) => mapItem(child, accessKey)) };
  }

  const navigationItem = mapItem(item, accessKey);
  return {
    ...section,
    key: `${item.key}-root`,
    href: navigationItem.href,
    permissionCode: navigationItem.permissionCode,
    items: [navigationItem],
  };
}

function mapItem(item: AuthUserModuleItem, inheritedAccessKey: MainAccessKey): MainNavigationItem {
  const link = findFirstLink(item);
  const access = {
    accessKey: getModuleAccessKey(item) ?? inheritedAccessKey,
    permissionCode: item.permissionCode ?? undefined,
    requiredActions: getRequiredActions(item),
  };
  const href = link ? getModuleRoute(toModuleCode(link.moduleCode)) : MODULE_ROUTE_FALLBACK;
  const children = item.children.length
    ? item.children.map((child) => mapItem(child, access.accessKey))
    : createModuleSubpages(item, href, access);

  return {
    key: item.key,
    label: item.label,
    href,
    ...access,
    iconName: item.iconName,
    children,
  };
}

function createModuleSubpages(
  item: AuthUserModuleItem,
  href: string,
  access: Pick<MainNavigationItem, "accessKey" | "permissionCode" | "requiredActions">,
): MainNavigationItem[] | undefined {
  const subpages = item.itemType === "LINK" ? ModuleSubpages[toModuleCode(item.moduleCode)] : undefined;

  return subpages?.map((subpage) => ({
    key: subpage.key,
    label: subpage.label,
    href: `${href}${subpage.path}`,
    ...access,
    iconName: subpage.iconName,
  }));
}

function getModuleAccessKey(item: AuthUserModuleItem): MainAccessKey | undefined {
  const link = findFirstLink(item);
  return link ? ModuleAccessKeys.get(toModuleCode(link.moduleCode)) : undefined;
}

function getRequiredActions(item: AuthUserModuleItem): MainAccessAction[] | undefined {
  return item.requiredActions?.includes("view") ? ["view"] : undefined;
}

function findFirstLink(item: AuthUserModuleItem): AuthUserModuleItem | undefined {
  if (item.itemType === "LINK") return item;
  for (const child of item.children) {
    const link = findFirstLink(child);
    if (link) return link;
  }
}

function toModuleCode(moduleCode: string | null | undefined) {
  return moduleCode?.trim().toUpperCase() ?? "";
}

function collectModuleAccessKeys(sections: MainNavigationSection[]) {
  const accessKeys = new Map<string, MainAccessKey>();
  const visit = (item: MainNavigationItem) => {
    if (item.permissionCode) accessKeys.set(toModuleCode(item.permissionCode), item.accessKey);
    item.children?.forEach(visit);
  };
  sections.forEach((section) => section.items.forEach(visit));
  return accessKeys;
}
