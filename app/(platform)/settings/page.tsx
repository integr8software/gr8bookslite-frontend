import { redirect } from "next/navigation";
import { SettingsHref } from "@gr8books/frontend/platform/constants/account/AccountConstants";

export default function Page() {
  redirect(SettingsHref);
}
