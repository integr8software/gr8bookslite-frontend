"use client";

import { Suspense, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useMainLayout } from "@gr8books/frontend/platform/hooks/app-shell/useMainLayout";
import { MainLoadingScreen } from "@gr8books/frontend/shared/ui/feedback/MainLoadingScreen";
import { AnnouncementBanner } from "./announcements/AnnouncementBanner";
import { AnnouncementCriticalModal } from "./announcements/AnnouncementCriticalModal";
import { AppFooter } from "./AppFooter";
import { HelpDialogLoading } from "./help/HelpDialogLoading";
import { AppPageHeader } from "./AppPageHeader";
import { AppNavigationProgress } from "./AppNavigationProgress";
import { AppSidebar } from "./sidebar/AppSidebar";
import { AppTopbar } from "./topbar/AppTopbar";
import { NoBranchAccess } from "./NoBranchAccess";
import { NoModuleAccess } from "./NoModuleAccess";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";
import { AiAssistantChat } from "@gr8books/frontend/shared/ui/ai-assistant/AiAssistantChat";
import { LogoutLoadingScreen } from "@gr8books/frontend/platform/ui/auth/LogoutLoadingScreen";
import { MaintenanceSpotlightTutorial } from "@gr8books/frontend/shared/ui/tour/SpotlightTutorial";
import { ActivityLogger } from "./ActivityLogger";
import { usePayrollPreviewCompany } from "@gr8books/frontend/products/payroll/hooks/company-information/usePayrollPreviewCompany";
import {
  PayrollPreviewNavigationSections,
  getPayrollPreviewBreadcrumbs,
  getPayrollPreviewSearchResults,
} from "@gr8books/frontend/products/payroll/data/PayrollPreviewNavigationData";
import { PayrollDashboardHref, PayrollSetupHref, getPayrollSetupTab, getPayrollSetupTabHref } from "@gr8books/frontend/products/payroll/constants/PayrollRoutes";
import { isAccountingSetupHref, useAccountingSetupPending } from "@gr8books/frontend/products/books/hooks/accounting-setup/useAccountingSetupStatus";

const HelpDialog = dynamic(() => import("@gr8books/frontend/platform/ui/app-shell/help/HelpDialog").then((mod) => mod.HelpDialog), {
  loading: () => <HelpDialogLoading />,
});

type AppShellProps = {
  children: ReactNode;
  className?: string;
};

export function AppShell({ children, className }: AppShellProps) {
  return (
    <Suspense fallback={<MainLoadingScreen message="Loading your workspace data..." />}>
      <AppShellContent className={className}>{children}</AppShellContent>
    </Suspense>
  );
}

function AppShellContent({ children, className }: AppShellProps) {
  const searchParams = useSearchParams();
  const [payrollExpansion, setPayrollExpansion] = useState<{ href: string; keys: string[] }>({ href: "", keys: [] });
  const {
    announcementState,
    activeHref,
    activeNavigationScope,
    availableCompanies,
    branchDropdownItems,
    breadcrumbs,
    canAccessMaster,
    canAccessWorkspace,
    canSwitchCompany,
    companyUserModuleItems,
    currentBranch,
    currentCompany,
    currentHelpArticle,
    currentUser,
    expandedKeys,
    hasBranchAccess,
    helpArticles,
    homeHref,
    isCompanySwitching,
    companySwitchMessage,
    isLoggingOut,
    routeAccessDecision,
    isModuleRouteDenied,
    isRedirectingToOnboarding,
    isShellLoading,
    isProfileLoading,
    isTopbarContextLoading,
    isBranchLoading,
    isHelpOpen,
    isNotificationsOpen,
    isSearchOpen,
    isSidebarOpen,
    isSidebarTransitionEnabled,
    navigationSections,
    notificationTab,
    query,
    searchResults,
    selectedHelpArticleKey,
    shouldAutoRevealActiveRoute,
    unreadNotificationCount,
    visibleNotifications,
    closeHelp,
    closeNotifications,
    closeSearch,
    closeSidebar,
    loadBranchOptions,
    markSidebarNavigation,
    markAllNotificationsAsRead,
    markNotificationAsRead,
    openHelp,
    selectBranch,
    selectCompany,
    setNotificationTab,
    setQuery,
    setSelectedHelpArticleKey,
    toggleExpandedKey,
    toggleNotifications,
    toggleSearch,
    toggleSidebar,
    switchToMaster,
    switchToWorkspace,
  } = useMainLayout();
  const payrollPreviewCompany = usePayrollPreviewCompany();
  const isPayrollPreview = activeHref === "/payroll" || activeHref.startsWith("/payroll/");
  const isApprovalTransactions = activeHref === "/books/system-administration/approval-management/approval-transactions";
  const sidebarActiveHref =
    isPayrollPreview && activeHref === PayrollSetupHref
      ? getPayrollSetupTabHref(getPayrollSetupTab(searchParams.get("tab")))
      : activeHref;
  const activePayrollSectionKey = PayrollPreviewNavigationSections.find((section) =>
    section.items.some((item) => item.href === sidebarActiveHref),
  )?.key;
  const payrollExpandedKeys =
    payrollExpansion.href === sidebarActiveHref
      ? payrollExpansion.keys
      : Array.from(new Set([...payrollExpansion.keys, ...(activePayrollSectionKey ? [activePayrollSectionKey] : [])]));
  const displayedExpandedKeys = isPayrollPreview ? payrollExpandedKeys : expandedKeys;
  function toggleDisplayedExpandedKey(key: string) {
    if (!isPayrollPreview) {
      toggleExpandedKey(key);
      return;
    }
    setPayrollExpansion({
      href: sidebarActiveHref,
      keys: payrollExpandedKeys.includes(key) ? payrollExpandedKeys.filter((expandedKey) => expandedKey !== key) : [...payrollExpandedKeys, key],
    });
  }
  const displayedCompany = isPayrollPreview ? payrollPreviewCompany : currentCompany;
  const displayedHomeHref = isPayrollPreview ? PayrollDashboardHref : homeHref;
  const displayedNavigationSections = isPayrollPreview ? PayrollPreviewNavigationSections : navigationSections;
  const displayedSearchResults = isPayrollPreview
    ? getPayrollPreviewSearchResults(query, sidebarActiveHref)
    : searchResults;
  const displayedBreadcrumbs = isPayrollPreview ? getPayrollPreviewBreadcrumbs(sidebarActiveHref) : breadcrumbs;
  const isCompanyScope = activeNavigationScope === "company";
  const isCompanyBranchAccessLoading = !isPayrollPreview && isCompanyScope && isBranchLoading;
  const shouldShowBranchContent = isPayrollPreview || !isCompanyScope || hasBranchAccess || isCompanyBranchAccessLoading;
  const isAdministrationScope = !isCompanyScope;
  // No Books sidebar until accounting setup is complete: the setup page is the only page then.
  const isSidebarHidden = useAccountingSetupPending(isCompanyScope && !isPayrollPreview && activeHref.startsWith("/books"));
  const isSuperAdminSidebarIdentity = currentUser.userRole === "Super Admin";
  const hasCompanySwitcher =
    !isSuperAdminSidebarIdentity && (canAccessMaster || canAccessWorkspace || canSwitchCompany || availableCompanies.length > 0);
  const hasBranchControls =
    !isPayrollPreview && isCompanyScope && (branchDropdownItems.length > 0 || isProfileLoading || isTopbarContextLoading);
  const mobileTopbarOffsetClassName = isApprovalTransactions
    ? "pt-[3.25rem]"
    : hasCompanySwitcher && hasBranchControls
      ? "pt-[9.8125rem] sm:pt-[6.8125rem] md:pt-[3.25rem]"
      : hasCompanySwitcher || hasBranchControls
        ? "pt-[6.8125rem] md:pt-[3.25rem]"
        : "pt-[3.25rem]";
  let administrationSidebarName = "Workspace";
  let administrationSidebarType = "Company Administration";

  if (isSuperAdminSidebarIdentity) {
    administrationSidebarName = "Integr8 Software Solutions Inc.";
    administrationSidebarType = "Master Control";
  } else if (activeNavigationScope === "master") {
    administrationSidebarName = "Master";
    administrationSidebarType = "Platform Administration";
  } else if (activeNavigationScope === "account") {
    administrationSidebarName = "Account";
    administrationSidebarType = "Account Settings";
  }

  if (isShellLoading) {
    return <MainLoadingScreen message={isRedirectingToOnboarding ? "Returning to onboarding..." : "Loading your workspace data..."} />;
  }

  if (isLoggingOut) {
    return <LogoutLoadingScreen />;
  }

  if (isCompanySwitching) {
    return <MainLoadingScreen message={companySwitchMessage} />;
  }

  if (isCompanyBranchAccessLoading) {
    return <MainLoadingScreen message="Loading company branches..." />;
  }

  if (routeAccessDecision.status !== "allowed") {
    return <MainLoadingScreen message="Checking your access..." />;
  }

  return (
    <div className={joinClasses("flex h-dvh min-h-0 max-w-full flex-col overflow-hidden bg-white text-darknavy", className)}>
      <ActivityLogger breadcrumbs={breadcrumbs} currentBranch={currentBranch} />
      <AppNavigationProgress />

      <AppTopbar
        activeHref={activeHref}
        activeNavigationScope={activeNavigationScope}
        availableCompanies={availableCompanies}
        branchDropdownItems={isPayrollPreview ? [] : branchDropdownItems}
        canAccessMaster={canAccessMaster}
        canAccessWorkspace={canAccessWorkspace}
        canSwitchCompany={canSwitchCompany}
        currentBranch={currentBranch}
        currentCompany={displayedCompany}
        currentUser={currentUser}
        homeHref={displayedHomeHref}
        isBranchLoading={isBranchLoading}
        isHelpOpen={isHelpOpen}
        isProfileLoading={isProfileLoading}
        isTopbarContextLoading={isPayrollPreview ? false : isTopbarContextLoading}
        isNotificationsOpen={isNotificationsOpen}
        isSearchOpen={isSearchOpen}
        isSidebarOpen={isSidebarOpen}
        notificationTab={notificationTab}
        notifications={visibleNotifications}
        query={query}
        searchResults={displayedSearchResults}
        unreadNotificationCount={unreadNotificationCount}
        onCloseHelp={closeHelp}
        onCloseNotifications={closeNotifications}
        onCloseSearch={closeSearch}
        onCloseSidebar={closeSidebar}
        onLoadBranchOptions={loadBranchOptions}
        onMarkNotificationAsRead={markNotificationAsRead}
        onMarkAllNotificationsAsRead={markAllNotificationsAsRead}
        onNotificationTabChange={setNotificationTab}
        onOpenHelp={openHelp}
        onQueryChange={setQuery}
        onSelectBranch={selectBranch}
        onSelectCompany={selectCompany}
        onSwitchToMaster={switchToMaster}
        onSwitchToWorkspace={switchToWorkspace}
        onToggleNotifications={toggleNotifications}
        onToggleSearch={toggleSearch}
        onToggleSidebar={toggleSidebar}
        canToggleSidebar={!isSidebarHidden}
      />

      <div className={joinClasses("relative flex min-h-0 flex-1 max-w-full", mobileTopbarOffsetClassName)}>
        {isSidebarHidden ? null : (
        <>
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={closeSidebar}
          className={joinClasses(
            "fixed inset-0 z-40 bg-transparent backdrop-blur-sm transition-opacity duration-300 ease-out motion-reduce:transition-none lg:hidden",
            isSidebarOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
          )}
        />

        <AppSidebar
          activeHref={sidebarActiveHref}
          companyBadgeLabel={isAdministrationScope && !isSuperAdminSidebarIdentity ? currentUser.initials : undefined}
          companyName={isPayrollPreview ? displayedCompany.name : isAdministrationScope ? administrationSidebarName : currentCompany.name}
          companyLogoUrl={
            isPayrollPreview ? displayedCompany.logoUrl : isAdministrationScope ? currentUser.profileImageUrl : currentCompany.logoUrl
          }
          companyLogoVariant={isSuperAdminSidebarIdentity ? "master-control" : undefined}
          typeOfCompany={
            isPayrollPreview
              ? "Payroll preview"
              : isAdministrationScope
                ? administrationSidebarType
                : (currentCompany.businessKind ?? "Company")
          }
          expandedKeys={displayedExpandedKeys}
          homeHref={displayedHomeHref}
          isLoading={isProfileLoading}
          isOpen={isSidebarOpen}
          isTransitionEnabled={isSidebarTransitionEnabled}
          navigationSections={displayedNavigationSections}
          userModuleItems={isPayrollPreview ? [] : companyUserModuleItems}
          canCustomizeSidebar={!isPayrollPreview && activeNavigationScope === "company"}
          shouldAutoScrollActiveItem={shouldAutoRevealActiveRoute}
          onClose={closeSidebar}
          onNavigateFromSidebar={markSidebarNavigation}
          onToggleExpandedKey={toggleDisplayedExpandedKey}
        />
        </>
        )}

        <main
          className={joinClasses(
            "isolate flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overflow-x-hidden [scrollbar-gutter:stable] bg-offwhite px-3 py-4 motion-reduce:transition-none sm:px-5 lg:px-6",
            isApprovalTransactions && "px-2 py-2 sm:px-5 sm:py-4 lg:px-6",
            isSidebarTransitionEnabled && "transition-[margin] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
            !isSidebarHidden && (isSidebarOpen || !isSidebarTransitionEnabled) && "lg:ml-78",
          )}
        >
          <AnnouncementBanner announcements={announcementState.bannerAnnouncements} onDismiss={announcementState.markRead} />
          <div className={isApprovalTransactions ? "hidden md:block" : undefined}>
            <AppPageHeader breadcrumbs={displayedBreadcrumbs} />
          </div>
          <div className={joinClasses("min-w-0 w-full", isApprovalTransactions && "min-h-0 flex flex-1 flex-col")}>
            {!shouldShowBranchContent ? (
              <NoBranchAccess companyName={currentCompany.name} />
            ) : isModuleRouteDenied && !isPayrollPreview ? (
              <NoModuleAccess homeHref={displayedHomeHref} />
            ) : (
              children
            )}
          </div>
          <div className={joinClasses("mt-auto w-full pt-4", isApprovalTransactions && "hidden md:block")}>
            <AppFooter />
          </div>
        </main>
      </div>

      {isHelpOpen ? (
        <HelpDialog
          articles={helpArticles}
          currentArticle={currentHelpArticle}
          selectedArticleKey={selectedHelpArticleKey}
          onClose={closeHelp}
          onSelectArticle={setSelectedHelpArticleKey}
        />
      ) : null}
      {/* No assistant during Accounting Setup for now (user decision 2026-12-23). */}
      {isApprovalTransactions || isAccountingSetupHref(activeHref) ? null : <AiAssistantChat />}
      <MaintenanceSpotlightTutorial />
      <AnnouncementCriticalModal
        key={announcementState.criticalAnnouncement?.id}
        criticalAnnouncement={announcementState.criticalAnnouncement}
        hasAcknowledgeError={announcementState.hasAcknowledgeError}
        isAcknowledging={announcementState.isAcknowledging}
        acknowledge={announcementState.acknowledge}
      />
    </div>
  );
}
