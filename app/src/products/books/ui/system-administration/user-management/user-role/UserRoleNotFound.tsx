import { ModuleNotFound } from "@/app/src/shared/ui/modules/screen-elements/ModuleNotFound";

export function UserRoleNotFound({
  href,
  title,
}: {
  href: string;
  title: string;
}) {
  return (
    <ModuleNotFound
      title={title}
      titleClassName="text-xl font-semibold text-darknavy"
      actionHref={href}
      actionLabel="Back"
    />
  );
}
