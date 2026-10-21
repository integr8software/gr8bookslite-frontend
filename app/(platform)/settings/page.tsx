import { redirect } from "next/navigation";
import { SettingsHref } from "@gr8books/platform/constants/account/AccountConstants";

export default function Page() {
  redirect(SettingsHref);
}
