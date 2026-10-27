import type { Metadata } from "next";
import { SignUpForm } from "@gr8books/frontend/platform/ui/auth/SignUpForm";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";

export const metadata: Metadata = {
  title: `Sign up | ${AppName}`,
};

export default function SignUpPage() {
  return <SignUpForm />;
}
