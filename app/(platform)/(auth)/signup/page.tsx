import type { Metadata } from "next";
import { SignUpForm } from "@/app/src/platform/auth/ui/SignUpForm";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";

export const metadata: Metadata = {
  title: `Sign up | ${AppName}`,
};

export default function SignUpPage() {
  return <SignUpForm />;
}
