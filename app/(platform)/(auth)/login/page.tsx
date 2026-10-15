import type { Metadata } from "next";
import { LoginForm } from "@/app/src/platform/auth/ui/LoginForm";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";

export const metadata: Metadata = {
  title: `Log in | ${AppName}`,
};

export default function LoginPage() {
  return <LoginForm />;
}
