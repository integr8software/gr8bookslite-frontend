import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

const legacyBooksRouteSegments = [
  "accounts-payable",
  "cash-disbursement",
  "cash-receipt",
  "dashboard",
  "delivery-vehicle-management",
  "financial-maintenance",
  "general-journal",
  "inventory",
  "item-management",
  "others",
  "party-management",
  "purchasing",
  "reports",
  "sales",
  "system-administration",
  "warehouse-management",
] as const;

const nextConfig: NextConfig = {
  transpilePackages: ["@gr8books/frontend"],
  async redirects() {
    return [
      { source: "/books/project-maintenance/:path*", destination: "/books/financial-maintenance/project-maintenance/:path*", permanent: false },
      { source: "/project-maintenance/:path*", destination: "/books/financial-maintenance/project-maintenance/:path*", permanent: false },
      { source: "/cash-disbursement/petty-cash-count-sheet/:id(\\d+)", destination: "/books/cash-disbursement/count-sheet/view/:id", permanent: false },
      { source: "/cash-disbursement/count-sheet/:id(\\d+)", destination: "/books/cash-disbursement/count-sheet/view/:id", permanent: false },
      { source: "/cash-disbursement/petty-cash-count-sheet/:path*", destination: "/books/cash-disbursement/count-sheet/:path*", permanent: false },
      { source: "/books/cash-disbursement/petty-cash-count-sheet/:id(\\d+)", destination: "/books/cash-disbursement/count-sheet/view/:id", permanent: false },
      { source: "/books/cash-disbursement/count-sheet/:id(\\d+)", destination: "/books/cash-disbursement/count-sheet/view/:id", permanent: false },
      { source: "/books/cash-disbursement/petty-cash-count-sheet/:path*", destination: "/books/cash-disbursement/count-sheet/:path*", permanent: false },
      { source: "/accounting/cash-disbursement/petty-cash-count-sheet/:id(\\d+)", destination: "/books/cash-disbursement/count-sheet/view/:id", permanent: false },
      { source: "/accounting/cash-disbursement/count-sheet/:id(\\d+)", destination: "/books/cash-disbursement/count-sheet/view/:id", permanent: false },
      { source: "/accounting/cash-disbursement/petty-cash-count-sheet/:path*", destination: "/books/cash-disbursement/count-sheet/:path*", permanent: false },
      { source: "/accounting", destination: "/books", permanent: false },
      { source: "/accounting/:path*", destination: "/books/:path*", permanent: false },
      ...legacyBooksRouteSegments.map((segment) => ({
        source: `/${segment}/:path*`,
        destination: `/books/${segment}/:path*`,
        permanent: false,
      })),
    ];
  },
  poweredByHeader: false,
  allowedDevOrigins: ["192.168.18.190", "192.168.8.163"],
  serverExternalPackages: [
    "@jsreport/jsreport-chrome-pdf",
    "@jsreport/jsreport-core",
    "@jsreport/jsreport-handlebars",
    "puppeteer",
    "puppeteer-core",
  ],
  turbopack: {
    root: process.cwd(),
  },
  experimental: {
    staleTimes: {
      dynamic: 30,
      static: 300,
    },
    serverActions: {
      allowedOrigins: ["staging.gr8booksneo.integr8.com.ph"],
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: ["Perm", "issions-Policy"].join(""),
            value: "camera=(), microphone=(self), geolocation=(self)",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
        ],
      },
    ];
  },
};

export default function config(phase: string): NextConfig {
  return {
    ...nextConfig,
    typescript: {
      tsconfigPath:
        phase === PHASE_PRODUCTION_BUILD ? "tsconfig.build.json" : "tsconfig.json",
    },
  };
}
