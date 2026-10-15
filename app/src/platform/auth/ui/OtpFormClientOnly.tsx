"use client";

import dynamic from "next/dynamic";

export const OtpFormClientOnly = dynamic(
  () => import("@/app/src/platform/auth/ui/OtpForm").then((module) => module.OtpForm),
  {
    ssr: false,
  },
);
