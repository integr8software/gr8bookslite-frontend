import { redirect } from "next/navigation";
import { SettingsHref } from "@/app/src/platform/account/constants/AccountConstants";

export default function Page() {
  redirect(SettingsHref);
}
