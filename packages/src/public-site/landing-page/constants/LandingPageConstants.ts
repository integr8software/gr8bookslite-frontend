import type {
  LandingPageFooterGroup,
  LandingPageLink,
} from "@gr8books/frontend/public-site/landing-page/types/LandingPageTypes";

export const LandingPageNavigationLinks = [
	{ label: "Product", href: "/#product" },
	{ label: "Features", href: "/#features" },
	{ label: "Testimonials", href: "/#testimonials" },
	{ label: "Pricing", href: "/#pricing" },
] as const satisfies readonly LandingPageLink[];

export const LandingPageFooterGroups = [
  {
    title: "Product",
    links: LandingPageNavigationLinks,
  },
  {
    title: "Account",
    links: [
      { label: "Log in", href: "/login" },
      { label: "Create workspace", href: "/signup" },
      { label: "Forgot password", href: "/forgot-password" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "FAQ", href: "/faq" },
      { label: "Contact Us", href: "/contact-us" },
      { label: "Terms of Service", href: "/terms-of-service" },
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Return & Refund Policy", href: "/return-and-refund-policy" },
    ],
  },
] as const satisfies readonly LandingPageFooterGroup[];
