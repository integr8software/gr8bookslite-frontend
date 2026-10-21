"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Quote, Star } from "lucide-react";

const testimonials = [
  {
    platform: "Accounting",
    quote:
      "Gr8Books Neo cut our month-end close from five days to a few hours. The AI categorization is highly accurate, and our financial records are finally easier to manage.",
    initials: "PN",
    name: "Priya Nair",
    role: "CFO & Co-Founder, Fintelo",
    avatar: "from-skyblue to-sky-700",
  },
  {
    platform: "Payroll",
    quote:
      "Our payroll team spends less time checking spreadsheets. The AI-assisted payroll review helps us catch missing data before payday.",
    initials: "AR",
    name: "Ana Reyes",
    role: "People Operations Lead, Northstar",
    avatar: "from-emerald-300 to-emerald-700",
  },
  {
    platform: "CRM",
    quote: "Our sales and finance teams now work from the same customer records. We have better visibility from opportunity to revenue.",
    initials: "MW",
    name: "Marcus Webb",
    role: "CEO, Parcelr",
    avatar: "from-violet-300 to-violet-700",
  },
] as const;

const metrics = [
  { value: "12 hrs", label: "saved per team per week on average" },
  { value: "94%", label: "reduction in manual data entry errors" },
  { value: "3 days", label: "average time to full onboarding", accent: true },
  { value: "4.9", label: "average rating across 800+ reviews", rating: true },
] as const;

function RatingStars() {
  return (
    <div className="flex gap-0.5 text-citron" aria-label="Five star rating">
      {Array.from({ length: 5 }).map((_, index) => (
        <Star key={index} className="h-3.5 w-3.5 fill-current" />
      ))}
    </div>
  );
}

function TestimonialCard({ testimonial, compact = false }: Readonly<{ testimonial: (typeof testimonials)[number]; compact?: boolean }>) {
  return (
    <article
      className={`flex h-full flex-col rounded-2xl border border-darknavy/10 bg-white shadow-[0_10px_30px_rgba(33,39,56,0.06)] ${compact ? "p-5" : "p-6"}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-skyblue/10 text-sky-700">
          <Quote className="h-4 w-4 rotate-180 fill-current" />
        </div>
        <span className="rounded-full bg-skyblue/10 px-2.5 py-1 text-[10px] font-bold text-sky-700">{testimonial.platform}</span>
      </div>
      <blockquote className={`mt-5 font-semibold leading-6 tracking-[-0.01em] text-darknavy ${compact ? "text-sm" : "text-base"}`}>
        &quot;{testimonial.quote}&quot;
      </blockquote>
      <div className="mt-auto border-t border-darknavy/10 pt-5">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${testimonial.avatar} text-xs font-bold text-white`}
          >
            {testimonial.initials}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-darknavy">{testimonial.name}</p>
            <p className="text-[10px] leading-4 text-darknavy/45">{testimonial.role}</p>
          </div>
        </div>
        <div className="mt-3">
          <RatingStars />
        </div>
      </div>
    </article>
  );
}

export function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => setActiveIndex((index) => (index + 1) % testimonials.length), 6500);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <section id="testimonials" className="landing-section bg-white">
      <div className="landing-section-content">
        <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:items-center">
          <div>
            <h2 className="max-w-xl text-4xl font-semibold leading-[1.05] tracking-[-0.05em] text-darknavy sm:text-5xl">
              Trusted by teams building <span className="text-darknavy/75">better businesses.</span>
            </h2>
            <div className="mt-8 grid grid-cols-2 gap-3">
              {metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-darknavy/10 bg-white p-4 shadow-[0_8px_24px_rgba(33,39,56,0.06)] sm:p-5"
                >
                  <p
                    className={`flex items-center gap-1 text-2xl font-bold tracking-[-0.045em] ${"accent" in metric && metric.accent ? "text-sky-700" : "text-darknavy"}`}
                  >
                    {metric.value}
                    {"rating" in metric && metric.rating ? <Star className="h-4 w-4 fill-darknavy text-darknavy" /> : null}
                  </p>
                  <p className="mt-2 text-[11px] leading-5 text-darknavy/50">{metric.label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="hidden gap-4 lg:grid lg:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.platform}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: index * 0.12 }}
                whileHover={{ y: -4 }}
              >
                <TestimonialCard testimonial={testimonial} />
              </motion.div>
            ))}
          </div>
          <div
            className="lg:hidden"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={testimonials[activeIndex].platform}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.4 }}
              >
                <TestimonialCard testimonial={testimonials[activeIndex]} compact />
              </motion.div>
            </AnimatePresence>
            <div className="mt-4 flex justify-center gap-2" role="tablist" aria-label="Choose a customer testimonial">
              {testimonials.map((item, index) => (
                <button
                  key={item.platform}
                  type="button"
                  role="tab"
                  aria-selected={index === activeIndex}
                  aria-label={`View ${item.platform} testimonial`}
                  onClick={() => setActiveIndex(index)}
                  className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${index === activeIndex ? "w-7 bg-darknavy" : "w-2 bg-darknavy/25 hover:bg-darknavy/50"}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
