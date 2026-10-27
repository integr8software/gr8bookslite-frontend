import Link from "next/link";
import { LandingPageFooterGroups } from "@gr8books/frontend/public-site/landing-page/constants/LandingPageConstants";
import { LogoText } from "@gr8books/frontend/shared/ui/branding/LogoText";

export function LandingFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white py-12">
      <div className="landing-container">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1.8fr]">
          <div>
            <Link href="/" className="inline-flex text-xl font-semibold">
              <LogoText brandSuffixClassName="text-sm" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600">
              Connected business software for accounting, payroll, CRM, and the teams that keep your company moving.
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-3">
            {LandingPageFooterGroups.map((group) => (
              <div key={group.title}>
                <h2 className="text-sm font-semibold text-slate-950">{group.title}</h2>
                <ul className="mt-4 space-y-3 text-sm text-slate-600">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className="transition hover:text-sky-700">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} Gr8Books Neo. All rights reserved.</p>
          <p>Built for connected teams and growing businesses.</p>
        </div>
      </div>
    </footer>
  );
}
