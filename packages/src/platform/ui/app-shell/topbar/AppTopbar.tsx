"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { Bell, CircleHelp, Menu, Moon, PanelLeftClose, PanelLeftOpen, Search, Sun } from "lucide-react";
import { useLogout } from "@gr8books/frontend/platform/hooks/auth/useLogout";
import { useAccountPreferences } from "@gr8books/frontend/platform/hooks/account/useAccountPreferences";
import { ResolveAccountTheme } from "@gr8books/frontend/platform/services/account/AccountTheme";
import { LogoText } from "@gr8books/frontend/shared/ui/branding/LogoText";
import type { MainTopbarProps, OpenSwitcherKey } from "@gr8books/frontend/platform/types/app-shell/MainTopbarTypes";
import { NotificationsPanel } from "../notifications/NotificationsPanel";
import { GlobalSearchPanel } from "../search/GlobalSearchPanel";
import { AccountMenu } from "./AccountMenu";
import { BranchSwitcher } from "./BranchSwitcher";
import { CompanySwitcher } from "./CompanySwitcher";
import { TopbarWorkspaceSkeleton } from "./TopbarSkeletons";
import { SpotlightTutorialButton } from "@gr8books/frontend/shared/ui/tour/SpotlightTutorialButton";
import { getTopbarUserDescriptor } from "@gr8books/frontend/platform/data/app-shell/TopbarDisplayData";
import { isLargeNotificationPanel } from "./TopbarHelpers";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";

const CompanySwitcherKey: OpenSwitcherKey = "company";

export function AppTopbar({
  activeHref,
  activeNavigationScope,
  availableCompanies,
  branchDropdownItems,
  canAccessMaster,
  canAccessWorkspace,
  canSwitchCompany,
  currentBranch,
  currentCompany,
  currentUser,
  isBranchLoading,
  homeHref,
  isHelpOpen,
  isNotificationsOpen,
  isProfileLoading = false,
  isTopbarContextLoading = false,
  isSearchOpen,
  isSidebarOpen,
  notificationTab,
  notifications,
  query,
  searchResults,
  unreadNotificationCount,
  onCloseHelp,
  onCloseNotifications,
  onCloseSearch,
  onCloseSidebar,
  onLoadBranchOptions,
  onMarkAllNotificationsAsRead,
  onMarkNotificationAsRead,
  onNotificationTabChange,
  onOpenHelp,
  onQueryChange,
  onSelectBranch,
  onSelectCompany,
  onSwitchToMaster,
  onSwitchToWorkspace,
  onToggleNotifications,
  onToggleSearch,
  onToggleSidebar,
  canToggleSidebar = true,
}: MainTopbarProps) {
  const logout = useLogout();
  const hasHydratedTheme = useAccountPreferences((state) => state.hasHydrated);
  const theme = useAccountPreferences((state) => state.theme);
  const setTheme = useAccountPreferences((state) => state.setTheme);
  const desktopSearchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const SidebarIcon = isSidebarOpen ? PanelLeftClose : PanelLeftOpen;
  const isApprovalTransactions = activeHref === "/books/system-administration/approval-management/approval-transactions";
  const resolvedTheme = ResolveAccountTheme(theme);
  const isDarkTheme = resolvedTheme === "midnight-dark";
  const ThemeToggleIcon = isDarkTheme ? Sun : Moon;
  const [openSwitcherState, setOpenSwitcherState] = useState<{
    href: string;
    key: OpenSwitcherKey | null;
  }>({
    href: activeHref,
    key: null,
  });
  const [profileMenuOpenPath, setProfileMenuOpenPath] = useState<string | null>(null);
  const openSwitcherKey = openSwitcherState.href === activeHref ? openSwitcherState.key : null;
  const isProfileMenuOpen = profileMenuOpenPath === activeHref;
  const userDescriptor = getTopbarUserDescriptor(currentUser);
  const isSuperAdmin = currentUser.userRole === "Super Admin";
  const canShowCompanySwitcher = !isSuperAdmin && (canAccessMaster || canAccessWorkspace || canSwitchCompany || availableCompanies.length > 0);
  const canShowBranchSwitcher = activeNavigationScope === CompanySwitcherKey && branchDropdownItems.length > 0;
  const shouldShowWorkspaceSkeleton = isProfileLoading || isTopbarContextLoading;
  const canShowBranchSkeleton = activeNavigationScope === CompanySwitcherKey && shouldShowWorkspaceSkeleton;
  const hasBothMobileWorkspaceControls = canShowCompanySwitcher && (canShowBranchSwitcher || canShowBranchSkeleton);
  const hasMobileWorkspaceControls = canShowCompanySwitcher || canShowBranchSwitcher || canShowBranchSkeleton;
  const topbarFloatingPanelTopClass = "top-[3.25rem]";

  const closeMobileSidebar = useCallback(() => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      onCloseSidebar();
    }
  }, [onCloseSidebar]);

  const closeSwitcher = useCallback(() => {
    setOpenSwitcherState({ href: activeHref, key: null });
  }, [activeHref]);

  const closeDropdownNotifications = useCallback(() => {
    if (!isLargeNotificationPanel()) {
      onCloseNotifications();
    }
  }, [onCloseNotifications]);

  const focusSearchInput = useCallback(() => {
    window.requestAnimationFrame(() => {
      const visibleInput = [desktopSearchInputRef.current, mobileSearchInputRef.current].find(
        (input) => input && input.getClientRects().length > 0,
      );

      visibleInput?.focus();
      visibleInput?.select();
    });
  }, []);

  useEffect(() => {
    if (!isSearchOpen && !isNotificationsOpen && !isProfileMenuOpen && !openSwitcherKey) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target;

      if (!(target instanceof Element)) {
        return;
      }

      if (isSearchOpen && !target.closest("[data-main-search-root]")) {
        onCloseSearch();
      }

      if (isNotificationsOpen && !target.closest("[data-main-notifications-root]")) {
        onCloseNotifications();
      }

      if (isProfileMenuOpen && !target.closest("[data-main-profile-root]")) {
        setProfileMenuOpenPath(null);
      }

      if (openSwitcherKey && !target.closest("[data-main-switcher-root]")) {
        setOpenSwitcherState({ href: activeHref, key: null });
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [activeHref, isNotificationsOpen, isProfileMenuOpen, isSearchOpen, onCloseNotifications, onCloseSearch, openSwitcherKey]);

  useEffect(() => {
    if (!isSearchOpen) {
      return;
    }

    focusSearchInput();
  }, [focusSearchInput, isSearchOpen]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const isSearchShortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";
      const isHelpShortcut = event.key === "F1";
      const isNotificationsShortcut = event.key === "F9";

      if (!isSearchShortcut && !isHelpShortcut && !isNotificationsShortcut) {
        return;
      }

      event.preventDefault();
      closeSwitcher();
      closeMobileSidebar();

      if (isHelpShortcut) {
        closeDropdownNotifications();
        onCloseSearch();

        if (isHelpOpen) {
          onCloseHelp();
          return;
        }

        onOpenHelp();
        return;
      }

      if (isNotificationsShortcut) {
        onCloseSearch();
        onCloseHelp();
        onToggleNotifications();
        return;
      }

      closeDropdownNotifications();

      if (isSearchOpen) {
        onCloseSearch();
        return;
      }

      onToggleSearch();
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    activeHref,
    closeDropdownNotifications,
    closeMobileSidebar,
    closeSwitcher,
    focusSearchInput,
    isHelpOpen,
    isSearchOpen,
    isSidebarOpen,
    onCloseHelp,
    onCloseNotifications,
    onCloseSearch,
    onCloseSidebar,
    onOpenHelp,
    onToggleNotifications,
    onToggleSearch,
  ]);

  function handleTopbarPointerDownCapture(event: ReactPointerEvent<HTMLElement>) {
    if (!isSidebarOpen || typeof window === "undefined") {
      return;
    }

    const target = event.target;

    if (window.innerWidth >= 1024 || !(target instanceof Element) || target.closest("[data-main-sidebar-toggle]")) {
      return;
    }

    onCloseSidebar();
  }

  function handleToggleSearch() {
    closeSwitcher();
    closeMobileSidebar();
    closeDropdownNotifications();
    onToggleSearch();
  }

  function handleToggleNotifications() {
    closeSwitcher();
    closeMobileSidebar();
    onToggleNotifications();
  }

  function handleToggleTheme() {
    setTheme(isDarkTheme ? "classic-light" : "midnight-dark");
  }

  function handleToggleSidebar() {
    closeSwitcher();
    closeDropdownNotifications();
    onToggleSidebar();
  }

  function handleOpenHelp() {
    closeSwitcher();
    closeMobileSidebar();
    closeDropdownNotifications();
    onOpenHelp();
  }

  function toggleSwitcher(key: OpenSwitcherKey) {
    const next = openSwitcherKey === key ? null : key;

    if (next === "branch") {
      onLoadBranchOptions();
    }

    closeMobileSidebar();
    onCloseSearch();
    closeDropdownNotifications();
    setProfileMenuOpenPath(null);
    setOpenSwitcherState({ href: activeHref, key: next });
  }

  function toggleProfileMenu() {
    closeSwitcher();
    closeMobileSidebar();
    onCloseSearch();
    closeDropdownNotifications();
    setProfileMenuOpenPath((current) => (current === activeHref ? null : activeHref));
  }

  return (
    <header
      data-main-topbar-root
      onPointerDownCapture={handleTopbarPointerDownCapture}
      className="fixed inset-x-0 top-0 z-50 border-b border-darknavy/10 bg-white/95 backdrop-blur"
    >
      <div className="flex h-[3.25rem] items-center gap-1.5 px-2 sm:px-3 lg:px-4">
        {canToggleSidebar ? (
        <button
          type="button"
          data-main-sidebar-toggle
          data-spotlight-id="workspace-sidebar-toggle"
          onClick={handleToggleSidebar}
          aria-label="Toggle sidebar"
          aria-pressed={isSidebarOpen}
          className="flex h-10 w-10 items-center justify-center rounded-md text-darknavy transition hover:bg-darknavy/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
        >
          <Menu className="h-5 w-5 lg:hidden" aria-hidden="true" />
          <SidebarIcon className="hidden h-5 w-5 lg:block" aria-hidden="true" />
        </button>
        ) : null}

        <Link
          href={homeHref}
          className={joinClasses(
            isApprovalTransactions
              ? "mr-1 inline-flex min-w-fit rounded-md px-1 py-1.5 text-base font-semibold transition hover:bg-darknavy/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35 sm:px-2 sm:text-xl"
              : "mr-1 hidden min-w-fit rounded-md px-2 py-1.5 text-xl font-semibold transition hover:bg-darknavy/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35 sm:inline-flex",
          )}
        >
          <LogoText brandSuffixClassName="text-sm" />
        </Link>

        <nav
          aria-label="Workspace controls"
          className="hidden min-w-0 flex-1 items-center gap-2 md:flex md:max-w-92 lg:max-w-md xl:max-w-lg"
        >
          {shouldShowWorkspaceSkeleton && canShowCompanySwitcher ? (
            <TopbarWorkspaceSkeleton />
          ) : canShowCompanySwitcher ? (
            <CompanySwitcher
              activeHref={activeHref}
              activeNavigationScope={activeNavigationScope}
              availableCompanies={availableCompanies}
              canAccessMaster={canAccessMaster}
              canAccessWorkspace={canAccessWorkspace}
              currentCompany={currentCompany}
              isOpen={openSwitcherKey === CompanySwitcherKey}
              spotlightId="workspace-company-switcher"
              onClose={closeSwitcher}
              onSelectCompany={onSelectCompany}
              onSwitchToMaster={onSwitchToMaster}
              onSwitchToWorkspace={onSwitchToWorkspace}
              onToggle={() => toggleSwitcher(CompanySwitcherKey)}
            />
          ) : null}

          {canShowBranchSkeleton ? (
            <TopbarWorkspaceSkeleton />
          ) : canShowBranchSwitcher ? (
            <BranchSwitcher
              branchDropdownItems={branchDropdownItems}
              currentBranch={currentBranch}
              isLoading={isBranchLoading}
              isOpen={openSwitcherKey === "branch"}
              onClose={closeSwitcher}
              onSelectBranch={onSelectBranch}
              onToggle={() => toggleSwitcher("branch")}
            />
          ) : null}
        </nav>

        <div className="ml-auto flex shrink-0 items-center justify-end gap-1 sm:gap-2">
          <div className="relative hidden w-52 shrink-0 xl:block 2xl:w-72" data-main-search-root data-spotlight-id="workspace-search">
            <button
              type="button"
              onClick={handleToggleSearch}
              aria-expanded={isSearchOpen}
              className="flex h-10 w-full items-center gap-3 rounded-md border border-darknavy/10 bg-white px-3 text-left text-sm text-darknavy/45 shadow-sm transition hover:border-skyblue/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">Search anything...</span>
              <kbd className="hidden shrink-0 rounded border border-darknavy/10 bg-offwhite px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-darknavy/50 2xl:inline-flex">
                Ctrl + K
              </kbd>
            </button>
            {isSearchOpen ? (
              <GlobalSearchPanel
                inputRef={desktopSearchInputRef}
                query={query}
                results={searchResults}
                onClose={onCloseSearch}
                onQueryChange={onQueryChange}
                className="absolute right-0 top-12 w-[24rem]"
              />
            ) : null}
          </div>

          <button
            type="button"
            onClick={handleToggleSearch}
            aria-label="Search"
            aria-expanded={isSearchOpen}
            data-main-search-root
            data-spotlight-id="workspace-search"
            className={joinClasses(
              "flex h-10 w-10 items-center justify-center rounded-full text-darknavy transition-all duration-200 ease-out hover:bg-darknavy/5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35 motion-reduce:transition-none motion-reduce:active:scale-100 md:rounded-md xl:hidden",
              isApprovalTransactions && "hidden md:flex",
            )}
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="relative" data-main-notifications-root data-spotlight-id="workspace-notifications">
            <button
              type="button"
              onClick={handleToggleNotifications}
              aria-label="Notifications"
              aria-expanded={isNotificationsOpen}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-darknavy transition-all duration-200 ease-out hover:bg-darknavy/5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35 motion-reduce:transition-none motion-reduce:active:scale-100 md:rounded-md"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              {unreadNotificationCount > 0 ? (
                <span className={joinClasses(
                  "absolute right-2 top-2 bg-skyblue text-white ring-2 ring-white",
                  isApprovalTransactions
                    ? "flex min-h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold leading-none"
                    : "h-2.5 w-2.5 rounded-full shadow-[0_0_10px_rgb(var(--skyblue-rgb)/0.45)]",
                )}>
                  {isApprovalTransactions ? unreadNotificationCount : null}
                </span>
              ) : null}
            </button>

            <div
              className={joinClasses(
                "fixed right-2 z-50 w-[min(32rem,calc(100vw-1rem))] origin-top-right transition-[opacity,transform] duration-150 ease-out will-change-[opacity,transform] motion-reduce:transition-none sm:right-4",
                topbarFloatingPanelTopClass,
                isNotificationsOpen
                  ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                  : "pointer-events-none translate-y-1 scale-[0.98] opacity-0",
              )}
            >
              <NotificationsPanel
                notifications={notifications}
                tab={notificationTab}
                unreadCount={unreadNotificationCount}
                onClose={onCloseNotifications}
                onMarkAsRead={onMarkNotificationAsRead}
                onMarkAllAsRead={onMarkAllNotificationsAsRead}
                onTabChange={onNotificationTabChange}
                className="max-h-[calc(100vh-5rem)] rounded-xl"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleTheme}
            disabled={!hasHydratedTheme}
            aria-label={isDarkTheme ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={isDarkTheme}
            title={isDarkTheme ? "Switch to light mode" : "Switch to dark mode"}
            className={joinClasses(
              "flex h-10 w-10 items-center justify-center rounded-full text-darknavy transition-all duration-200 ease-out hover:bg-darknavy/5 active:scale-95 disabled:cursor-wait disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35 motion-reduce:transition-none motion-reduce:active:scale-100 md:rounded-md",
              isApprovalTransactions && "hidden md:flex",
            )}
          >
            <ThemeToggleIcon className="h-5 w-5" aria-hidden="true" />
          </button>

          <span className={isApprovalTransactions ? "hidden md:inline-flex" : undefined}>
            <SpotlightTutorialButton activeHref={activeHref} />
          </span>

          <button
            type="button"
            onClick={handleOpenHelp}
            aria-label="Help"
            className={joinClasses(
              "flex h-10 w-10 items-center justify-center rounded-full text-darknavy transition-all duration-200 ease-out hover:bg-darknavy/5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/35 motion-reduce:transition-none motion-reduce:active:scale-100 md:rounded-md",
              isApprovalTransactions && "hidden md:flex",
            )}
          >
            <CircleHelp className="h-5 w-5" aria-hidden="true" />
          </button>

          <AccountMenu
            currentUser={currentUser}
            isOpen={isProfileMenuOpen}
            isProfileLoading={isProfileLoading}
            userDescriptor={userDescriptor}
            onClose={() => setProfileMenuOpenPath(null)}
            onLogout={() => void logout()}
            onToggle={toggleProfileMenu}
          />
        </div>
      </div>

      {hasMobileWorkspaceControls && !isApprovalTransactions ? (
        <nav
          aria-label="Mobile workspace controls"
          className={joinClasses(
            "grid grid-cols-1 gap-2 border-t border-darknavy/10 px-3 py-2 md:hidden",
            hasBothMobileWorkspaceControls && "sm:grid-cols-2",
          )}
        >
          {shouldShowWorkspaceSkeleton && canShowCompanySwitcher ? (
            <TopbarWorkspaceSkeleton variant="mobile" />
          ) : canShowCompanySwitcher ? (
            <CompanySwitcher
              activeHref={activeHref}
              activeNavigationScope={activeNavigationScope}
              availableCompanies={availableCompanies}
              canAccessMaster={canAccessMaster}
              canAccessWorkspace={canAccessWorkspace}
              currentCompany={currentCompany}
              isOpen={openSwitcherKey === CompanySwitcherKey}
              spotlightId="workspace-company-switcher"
              variant="mobile"
              onClose={closeSwitcher}
              onSelectCompany={onSelectCompany}
              onSwitchToMaster={onSwitchToMaster}
              onSwitchToWorkspace={onSwitchToWorkspace}
              onToggle={() => toggleSwitcher(CompanySwitcherKey)}
            />
          ) : null}

          {canShowBranchSkeleton ? (
            <TopbarWorkspaceSkeleton variant="mobile" />
          ) : canShowBranchSwitcher ? (
            <BranchSwitcher
              branchDropdownItems={branchDropdownItems}
              currentBranch={currentBranch}
              isLoading={isBranchLoading}
              isOpen={openSwitcherKey === "branch"}
              mobileMenuTopClass="top-[10.75rem] sm:top-[7.75rem]"
              variant="mobile"
              onClose={closeSwitcher}
              onSelectBranch={onSelectBranch}
              onToggle={() => toggleSwitcher("branch")}
            />
          ) : null}
        </nav>
      ) : null}

      {isSearchOpen ? (
        <div data-main-search-root>
          <GlobalSearchPanel
            inputRef={mobileSearchInputRef}
            query={query}
            results={searchResults}
            onClose={onCloseSearch}
            onQueryChange={onQueryChange}
            className={joinClasses("fixed left-3 right-3 md:top-18 xl:hidden", topbarFloatingPanelTopClass)}
          />
        </div>
      ) : null}
    </header>
  );
}
