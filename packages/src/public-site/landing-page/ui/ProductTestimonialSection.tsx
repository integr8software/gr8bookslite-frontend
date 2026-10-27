import { Star } from "lucide-react";

const testimonials = {
  accounting: {
    stat: "12 hrs",
    statLabel: "saved per team per week on average",
    quote: "Gr8Books Neo cut our month-end close from five days to a few hours. Our financial records are finally easier to manage.",
    name: "Priya Nair",
    role: "CFO & Co-Founder, Fintelo",
    initials: "PN",
  },
  payroll: {
    stat: "3 days",
    statLabel: "faster payroll preparation on average",
    quote:
      "Our payroll team spends less time checking spreadsheets. The AI-assisted payroll review helps us catch missing data before payday.",
    name: "Ana Reyes",
    role: "People Operations Lead, Northstar",
    initials: "AR",
  },
  crm: {
    stat: "28%",
    statLabel: "more follow-ups completed on time",
    quote: "Our sales and finance teams now work from the same customer records. We have better visibility from opportunity to revenue.",
    name: "Marcus Webb",
    role: "CEO, Parcel",
    initials: "MW",
  },
} as const;

type ProductKey = keyof typeof testimonials;

export function ProductTestimonialSection({ product }: { product: ProductKey }) {
  const testimonial = testimonials[product];

  return (
    <section className="border-t border-slate-200 bg-white py-20 sm:py-24">
      <div className="landing-container grid items-center gap-12 lg:grid-cols-[0.82fr_1.18fr]">
        <div>
          <h2 className="font-heading text-4xl font-semibold leading-[1.08] tracking-[-0.045em] text-darknavy sm:text-5xl">
            Trusted by teams building better businesses.
          </h2>
          <div className="mt-8 grid max-w-sm grid-cols-2 gap-4">
            {[
              [testimonial.stat, testimonial.statLabel],
              ["94%", "reduction in manual data entry errors"],
              ["3 days", "average time to full onboarding"],
              ["4.9 ★", "average rating across 800+ reviews"],
            ].map(([value, label], index) => (
              <div key={`${value}-${index}`} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="font-heading text-2xl font-semibold text-darknavy">{value}</p>
                <p className="mt-2 text-xs leading-5 text-slate-500">{label}</p>
              </div>
            ))}
          </div>
        </div>
        <article className="rounded-3xl border border-slate-200 bg-white p-7 shadow-[0_18px_50px_rgba(33,39,56,0.08)] sm:p-9">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-xl font-bold text-sky-600">“</div>
          <blockquote className="mt-7 max-w-2xl text-xl font-semibold leading-8 text-darknavy sm:text-2xl">
            “{testimonial.quote}”
          </blockquote>
          <div className="mt-8 flex items-center justify-between gap-4 border-t border-slate-200 pt-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-100 text-xs font-bold text-sky-700">
                {testimonial.initials}
              </span>
              <span>
                <span className="block text-sm font-bold text-darknavy">{testimonial.name}</span>
                <span className="block text-xs text-slate-500">{testimonial.role}</span>
              </span>
            </div>
            <div className="flex gap-0.5 text-citron" aria-label="5 out of 5 stars">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star key={index} className="h-4 w-4 fill-current" />
              ))}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
