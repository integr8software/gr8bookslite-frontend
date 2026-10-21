"use client";

import { Suspense, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useMainLayout } from "@gr8books/platform/hooks/app-shell/useMainLayout";
import { MainLoadingScreen } from "@gr8books/shared/ui/feedback/MainLoadingScreen";
import { AppFooter } from "./AppFooter";
import { HelpDialogLoading } from "./help/HelpDialogLoading";
import { AppPageHeader } from "./AppPageHeader";
import { AppNavigationProgress } from "./AppNavigationProgress";
import { AppSidebar } from "./sidebar/AppSidebar";
import { AppTopbar } from "./topbar/AppTopbar";
import { NoBranchAccess } from "./NoBranchAccess";
import { joinClasses } from "@gr8books/shared/utils/string.util";
import { AiAssistantChat } from "@gr8books/shared/ui/ai-assistant/AiAssistantChat";
import { LogoutLoadingScreen } from "@gr8books/platform/ui/auth/LogoutLoadingScreen";
import { MaintenanceSpotlightTutorial } from "@gr8books/shared/ui/tour/SpotlightTutorial";
import { ActivityLogger } from "./ActivityLogger";

const HelpDialog = dynamic(() => import("@gr8books/platform/ui/app-shell/help/HelpDialog").then((mod) => mod.HelpDialog), {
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
  const {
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
  const isCompanyScope = activeNavigationScope === "company";
  const isCompanyBranchAccessLoading = isCompanyScope && isBranchLoading;
  const shouldShowBranchContent = !isCompanyScope || hasBranchAccess || isCompanyBranchAccessLoading;
  const isAdministrationScope = !isCompanyScope;
  const isSuperAdminSidebarIdentity = currentUser.userRole === "Super Admin";
  const hasCompanySwitcher =
    !isSuperAdminSidebarIdentity &&
    (canAccessMaster || canAccessWorkspace || canSwitchCompany);
  const hasBranchControls =
    isCompanyScope &&
    (branchDropdownItems.length > 0 || isProfileLoading || isTopbarContextLoading);
  const mobileTopbarOffsetClassName = hasCompanySwitcher && hasBranchControls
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
        branchDropdownItems={branchDropdownItems}
        canAccessMaster={canAccessMaster}
        canAccessWorkspace={canAccessWorkspace}
        canSwitchCompany={canSwitchCompany}
        currentBranch={currentBranch}
        currentCompany={currentCompany}
        currentUser={currentUser}
        homeHref={homeHref}
        isBranchLoading={isBranchLoading}
        isHelpOpen={isHelpOpen}
        isProfileLoading={isProfileLoading}
        isTopbarContextLoading={isTopbarContextLoading}
        isNotificationsOpen={isNotificationsOpen}
        isSearchOpen={isSearchOpen}
        isSidebarOpen={isSidebarOpen}
        notificationTab={notificationTab}
        notifications={visibleNotifications}
        query={query}
        searchResults={searchResults}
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
      />

      <div className={joinClasses("relative flex min-h-0 flex-1 max-w-full", mobileTopbarOffsetClassName)}>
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
          activeHref={activeHref}
          companyBadgeLabel={isAdministrationScope && !isSuperAdminSidebarIdentity ? currentUser.initials : undefined}
          companyName={isAdministrationScope ? administrationSidebarName : currentCompany.name}
          companyLogoUrl={isAdministrationScope ? currentUser.profileImageUrl : currentCompany.logoUrl}
          companyLogoVariant={isSuperAdminSidebarIdentity ? "master-control" : undefined}
          typeOfCompany={isAdministrationScope ? administrationSidebarType : (currentCompany.businessKind ?? "Company")}
          expandedKeys={expandedKeys}
          homeHref={homeHref}
          isLoading={isProfileLoading}
          isOpen={isSidebarOpen}
          isTransitionEnabled={isSidebarTransitionEnabled}
          navigationSections={navigationSections}
          userModuleItems={companyUserModuleItems}
          canCustomizeSidebar={activeNavigationScope === "company"}
          shouldAutoScrollActiveItem={shouldAutoRevealActiveRoute}
          onClose={closeSidebar}
          onNavigateFromSidebar={markSidebarNavigation}
          onToggleExpandedKey={toggleExpandedKey}
        />

        <main
          className={joinClasses(
            "isolate flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overflow-x-hidden [scrollbar-gutter:stable] bg-offwhite px-3 py-4 motion-reduce:transition-none sm:px-5 lg:px-6",
            isSidebarTransitionEnabled && "transition-[margin] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
            (isSidebarOpen || !isSidebarTransitionEnabled) && "lg:ml-78",
          )}
        >
          <AppPageHeader breadcrumbs={breadcrumbs} />
          <div className="min-w-0 w-full">{shouldShowBranchContent ? children : <NoBranchAccess companyName={currentCompany.name} />}</div>
          <div className="mt-auto w-full pt-4">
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
      <AiAssistantChat />
      <MaintenanceSpotlightTutorial />
    </div>
  );
}
