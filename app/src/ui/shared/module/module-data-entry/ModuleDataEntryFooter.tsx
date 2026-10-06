import type { ReactNode } from "react";

export function ModuleDataEntryFooter({ details }: { details: ReactNode }) {
  return (
    <div className="relative z-10 flex shrink-0 justify-center border-t border-darknavy/10 bg-offwhite/50 px-5 py-3 [&_*]:!text-black">
      {details}
    </div>
  );
}
