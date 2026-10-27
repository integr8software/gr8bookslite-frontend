"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, BriefcaseBusiness, ChevronDown, Menu, Users, WalletCards, X } from "lucide-react";
import { LandingPageNavigationLinks } from "@gr8books/frontend/public-site/landing-page/constants/LandingPageConstants";
import { useLandingNavigation } from "@gr8books/frontend/public-site/landing-page/hooks/useLandingNavigation";
import { LandingActionLink } from "@gr8books/frontend/public-site/landing-page/ui/LandingActionLink";
import { LogoText } from "@gr8books/frontend/shared/ui/branding/LogoText";

export function LandingNavigation() {
  const { isMenuOpen, toggleMenu, closeMenu } = useLandingNavigation();
  const [isProductOpen, setIsProductOpen] = useState(false);

  const productLinks = [
    { label: "Accounting", href: "/product/accounting", description: "Books, invoices, inventory, and reporting.", icon: WalletCards },
    { label: "Payroll", href: "/product/payroll", description: "Employees, payslips, and payroll processing.", icon: BriefcaseBusiness },
    { label: "CRM", href: "/product/crm", description: "Customers, sales pipeline, and follow-ups.", icon: Users },
  ] as const;

  const navigationLinks = LandingPageNavigationLinks.filter((link) => link.label !== "Product");

  return (
    <header className="sticky top-0 z-30 border-b border-darknavy/10 bg-white/90 backdrop-blur-xl [view-transition-name:landing-navigation]">
      <div className="landing-container flex min-h-18 items-center justify-between gap-2">
        <Link href="/" className="shrink-0 text-lg font-semibold sm:text-xl">
          <LogoText brandSuffixClassName="text-sm" />
        </Link>

        <nav className="hidden items-center gap-8 text-xs font-semibold text-darknavy/55 md:flex">
          <div className="relative">
            <button
              type="button"
              className="inline-flex items-center gap-1 py-2 transition hover:text-darknavy"
              aria-expanded={isProductOpen}
              onClick={() => setIsProductOpen((open) => !open)}
            >
              Product
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isProductOpen ? "rotate-180" : ""}`} />
            </button>
            {isProductOpen ? (
              <div className="absolute left-1/2 top-full z-40 mt-3 w-80 -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                {productLinks.map((product) => (
                  <Link
                    key={product.label}
                    href={product.href}
                    onClick={() => setIsProductOpen(false)}
                    className="group flex items-start gap-3 rounded-xl p-3 transition hover:bg-skyblue/10"
                  >
                    <span className="mt-0.5 rounded-lg bg-skyblue/10 p-2 text-sky-700">
                      <product.icon className="h-4 w-4" />
                    </span>
                    <span className="flex-1">
                      <span className="block text-sm font-semibold text-darknavy">{product.label}</span>
                      <span className="mt-1 block text-xs font-normal leading-5 text-slate-500">{product.description}</span>
                    </span>
                    <ArrowUpRight className="mt-1 h-3.5 w-3.5 text-slate-400 transition group-hover:text-sky-700" />
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
          {navigationLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="relative py-2 transition after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-skyblue after:transition-transform hover:text-darknavy hover:after:scale-x-100"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden sm:block">
            <LandingActionLink href="/contact-us" variant="navigation">
              Get Support
            </LandingActionLink>
          </div>
          <div>
            <LandingActionLink href="/login" variant="navigation" transitionType="auth-forward">
              Log in
            </LandingActionLink>
          </div>
          <div className="[&_a]:min-h-10 [&_a]:px-3 [&_a]:text-xs [&_svg]:hidden sm:[&_a]:min-h-12 sm:[&_a]:px-6 sm:[&_a]:text-sm sm:[&_svg]:block">
            <LandingActionLink href="/signup" showArrow transitionType="auth-forward">
              Start free
            </LandingActionLink>
          </div>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-darknavy transition hover:bg-offwhite md:hidden"
            aria-label={isMenuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={isMenuOpen}
            aria-controls="landing-mobile-navigation"
            onClick={toggleMenu}
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {isMenuOpen ? (
        <nav
          id="landing-mobile-navigation"
          className="absolute inset-x-0 top-full border-y border-darknavy/10 bg-white p-5 shadow-lg md:hidden"
        >
          <div className="landing-container flex flex-col gap-1">
            <button
              type="button"
              onClick={() => setIsProductOpen((open) => !open)}
              className="flex items-center justify-between rounded-lg px-3 py-3 text-left text-sm font-semibold text-darknavy/70 hover:bg-skyblue/10 hover:text-sky-700"
            >
              Product <ChevronDown className={`h-4 w-4 transition-transform ${isProductOpen ? "rotate-180" : ""}`} />
            </button>
            {isProductOpen ? (
              <div className="mb-1 ml-3 border-l border-slate-200 pl-3">
                {productLinks.map((product) => (
                  <Link
                    key={product.label}
                    href={product.href}
                    onClick={closeMenu}
                    className="block rounded-lg px-3 py-2.5 text-sm text-darknavy/70 hover:bg-skyblue/10 hover:text-sky-700"
                  >
                    {product.label}
                  </Link>
                ))}
              </div>
            ) : null}
            {navigationLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={closeMenu}
                className="rounded-lg px-3 py-3 text-sm font-semibold text-darknavy/70 hover:bg-skyblue/10 hover:text-sky-700"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
