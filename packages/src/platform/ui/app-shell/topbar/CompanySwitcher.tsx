"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Building2, Calculator, ChevronDown, LayoutDashboard, UsersRound, type LucideIcon } from "lucide-react";
import type { MainCompany, MainNavigationScope } from "@gr8books/frontend/platform/types/app-shell/MainLayoutDomainTypes";
import { getTopbarCompaniesForProduct, TopbarProducts, type TopbarProductKey } from "@gr8books/frontend/platform/data/app-shell/TopbarProductData";
import { ImageSwatch } from "../identity/ImageSwatch";
import { MenuSeparator } from "./MenuPrimitives";
import { SwitcherButton } from "./SwitcherButton";
import type { SwitcherVariant } from "@gr8books/frontend/platform/types/app-shell/MainTopbarTypes";
import { getCompanySwitcherDescription } from "@gr8books/frontend/platform/data/app-shell/TopbarDisplayData";
import { getSwitcherMenuClassName } from "./TopbarHelpers";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";

type CompanySwitcherProps = {
  activeHref: string;
  activeNavigationScope: MainNavigationScope;
  availableCompanies: MainCompany[];
  canAccessMaster: boolean;
  canAccessWorkspace: boolean;
  currentCompany: MainCompany;
  isOpen: boolean;
  spotlightId?: string;
  variant?: SwitcherVariant;
  onClose: () => void;
  onSelectCompany: (companyId: string) => void;
  onSwitchToMaster: () => void;
  onSwitchToWorkspace: () => void;
  onToggle: () => void;
};

const TopbarProductIcons: Record<TopbarProductKey, LucideIcon> = {
  accounting: Calculator,
  crm: UsersRound,
  payroll: Building2,
};

export function CompanySwitcher({
  activeHref,
  activeNavigationScope,
  availableCompanies,
  canAccessMaster,
  canAccessWorkspace,
  currentCompany,
  isOpen,
  spotlightId,
  variant = "desktop",
  onClose,
  onSelectCompany,
  onSwitchToMaster,
  onSwitchToWorkspace,
  onToggle,
}: CompanySwitcherProps) {
  const router = useRouter();
  const [selectedProductKey, setSelectedProductKey] = useState<TopbarProductKey>(() => getProductKeyFromHref(activeHref));
  const isAdministrationActive = activeNavigationScope !== "company";
  const selectedProduct = TopbarProducts.find((product) => product.key === selectedProductKey) ?? TopbarProducts[0];

  const companiesForSelectedProduct =
    selectedProductKey === "payroll" && (activeHref === "/payroll" || activeHref.startsWith("/payroll/"))
      ? [currentCompany]
      : selectedProductKey === "crm" && (activeHref === "/crm" || activeHref.startsWith("/crm/"))
        ? (availableCompanies.length > 0 ? availableCompanies : [currentCompany])
        : getTopbarCompaniesForProduct(selectedProductKey, availableCompanies);

  const label =
    activeNavigationScope === "master"
      ? "Master Control"
      : activeNavigationScope === "workspace"
        ? "Workspace"
        : activeNavigationScope === "account"
          ? "Account"
          : currentCompany.name;
  const hasAdministrationOptions = canAccessMaster || canAccessWorkspace;

  useEffect(() => {
    setSelectedProductKey(getProductKeyFromHref(activeHref));
  }, [activeHref, isOpen]);

  const logoUrls = Array.from(
    new Set(
      [currentCompany.logoUrl, ...companiesForSelectedProduct.map((company) => company.logoUrl)].filter((logoUrl): logoUrl is string =>
        Boolean(logoUrl),
      ),
    ),
  );

  return (
    <div
      className={joinClasses(
        "relative min-w-0",
        variant === "desktop" ? "min-w-36 max-w-52 flex-1 basis-0 lg:max-w-56 xl:max-w-60" : "w-full",
      )}
      data-main-switcher-root
      data-spotlight-id={spotlightId}
    >
      <span aria-hidden="true" className="hidden">
        {logoUrls.map((logoUrl) => (
          <Image key={logoUrl} src={logoUrl} alt="" width={1} height={1} fetchPriority="high" loading="eager" preload unoptimized />
        ))}
      </span>
      <button
        type="button"
        onClick={onToggle}
        aria-label="Switch company"
        aria-expanded={isOpen}
        className={joinClasses(
          "flex h-10 w-full min-w-0 items-center gap-2 border border-darknavy/10 bg-white px-3 text-left text-sm shadow-sm transition-all duration-200 ease-out hover:border-skyblue/45 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35 motion-reduce:transition-none motion-reduce:active:scale-100",
          variant === "mobile" ? "rounded-full" : "rounded-md",
        )}
      >
        {isAdministrationActive ? (
          <LayoutDashboard className="h-4 w-4 shrink-0 text-darknavy/55" aria-hidden="true" />
        ) : currentCompany.logoUrl ? (
          <ImageSwatch imageUrl={currentCompany.logoUrl} className="h-5 w-5 rounded">
            <Building2 className="h-4 w-4 text-darknavy/55" aria-hidden="true" />
          </ImageSwatch>
        ) : (
          <Building2 className="h-4 w-4 shrink-0 text-darknavy/55" aria-hidden="true" />
        )}
        <span className="min-w-0 flex-1 truncate font-semibold text-darknavy">{label}</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-darknavy/45" aria-hidden="true" />
      </button>

      {isOpen ? (
        <div className={getSwitcherMenuClassName(variant)}>
          <div className="max-h-[min(24rem,calc(100vh-8rem))] space-y-1.5 overflow-y-auto overscroll-contain p-2">
            {hasAdministrationOptions ? (
              <>
                {canAccessMaster ? (
                  <SwitcherButton
                    description="Platform administration"
                    icon={LayoutDashboard}
                    isActive={activeNavigationScope === "master"}
                    label="Master Control"
                    onClick={() => {
                      onSwitchToMaster();
                      onClose();
                    }}
                  />
                ) : null}
                {canAccessWorkspace ? (
                  <SwitcherButton
                    description="Company administration"
                    icon={LayoutDashboard}
                    isActive={activeNavigationScope === "workspace"}
                    label="Workspace"
                    onClick={() => {
                      onSwitchToWorkspace();
                      onClose();
                    }}
                  />
                ) : null}
                <MenuSeparator />
              </>
            ) : null}

            <div className="px-1 pb-1">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-darknavy/45">Products</p>
              <div className="space-y-1">
                {TopbarProducts.map((product) => {
                  const ProductIcon = TopbarProductIcons[product.key];
                  const isSelected = product.key === selectedProductKey;

                  return (
                    <button
                      key={product.key}
                      type="button"
                      onClick={() => {
                        setSelectedProductKey(product.key);
                        if (product.key === "crm" && !activeHref.startsWith("/crm")) {
                          router.push("/crm");
                          onClose();
                        } else if (
                          product.key === "accounting" &&
                          (activeHref.startsWith("/crm") || activeHref.startsWith("/payroll"))
                        ) {
                          router.push("/books/dashboard");
                          onClose();
                        } else if (product.key === "payroll" && !activeHref.startsWith("/payroll")) {
                          router.push("/payroll/dashboard");
                          onClose();
                        }
                      }}
                      aria-pressed={isSelected}
                      className={joinClasses(
                        "flex w-full min-w-0 items-center gap-3 rounded-xl px-2 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35",
                        isSelected
                          ? "bg-skyblue/12 text-darknavy ring-1 ring-skyblue/28"
                          : "text-darknavy/60 hover:bg-darknavy/5 hover:text-darknavy",
                      )}
                    >
                      <span
                        className={joinClasses(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-md",
                          isSelected ? "bg-skyblue/18 text-darknavy" : "bg-offwhite text-darknavy/55",
                        )}
                      >
                        <ProductIcon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{product.label}</span>
                        <span className="block truncate text-xs text-darknavy/50">{product.description}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <MenuSeparator />
            <p className="px-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-darknavy/45">
              {selectedProduct.label} companies
            </p>

            {companiesForSelectedProduct.map((company) => {
              const isPayrollPreview = selectedProductKey === "payroll";
              const isCrmSelected = selectedProductKey === "crm";
              const isAccountingSelected = selectedProductKey === "accounting";
              const isCurrentActiveCompany = !isAdministrationActive && company.id === currentCompany.id;
              const isUnswitchable =
                company.isSwitchable === false && !isPayrollPreview && typeof company.id === "string" && company.id.startsWith("mock-");

              const isCompanyActiveForProduct =
                isPayrollPreview
                  ? activeHref === "/payroll" || activeHref.startsWith("/payroll/")
                  : isCrmSelected
                    ? (activeHref === "/crm" || activeHref.startsWith("/crm/")) && isCurrentActiveCompany
                    : isCurrentActiveCompany && !activeHref.startsWith("/crm") && !activeHref.startsWith("/payroll");

              return (
                <SwitcherButton
                  key={company.id}
                  description={getCompanySwitcherDescription(company)}
                  disabled={isUnswitchable}
                  icon={Building2}
                  imageUrl={company.logoUrl}
                  isActive={isCompanyActiveForProduct}
                  label={company.name}
                  status={company.status}
                  onClick={() => {
                    if (isPayrollPreview) {
                      router.push("/payroll/dashboard");
                      onClose();
                      return;
                    }
                    if (isCrmSelected) {
                      onSelectCompany(company.id);
                      router.push("/crm");
                      onClose();
                      return;
                    }
                    if (isAccountingSelected) {
                      onSelectCompany(company.id);
                      if (activeHref.startsWith("/crm") || activeHref.startsWith("/payroll")) {
                        router.push("/books/dashboard");
                      }
                      onClose();
                      return;
                    }
                    if (isUnswitchable) {
                      return;
                    }
                    onSelectCompany(company.id);
                    onClose();
                  }}
                />
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function getProductKeyFromHref(href: string): TopbarProductKey {
  if (!href) return "accounting";
  const path = href.split("?")[0].split("#")[0];

  if (path === "/payroll" || path.startsWith("/payroll/")) {
    return "payroll";
  }

  if (path === "/crm" || path.startsWith("/crm/") || path.startsWith("/crm")) {
    return "crm";
  }

  return "accounting";
}
