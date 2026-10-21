import type { Metadata } from "next";
import { LoginForm } from "@gr8books/platform/ui/auth/LoginForm";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";

export const metadata: Metadata = {
  title: `Log in | ${AppName}`,
};

export default function LoginPage() {
  return <LoginForm />;
}
