"use client";

import dynamic from "next/dynamic";

export const OtpFormClientOnly = dynamic(
  () => import("@gr8books/platform/ui/auth/OtpForm").then((module) => module.OtpForm),
  {
    ssr: false,
  },
);
