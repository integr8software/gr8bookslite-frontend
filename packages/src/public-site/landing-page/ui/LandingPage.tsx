import { BackToTopButton } from "@gr8books/frontend/public-site/landing-page/ui/BackToTopButton";
import { CallToActionSection } from "@gr8books/frontend/public-site/landing-page/ui/CallToActionSection";
import { FeaturesSection } from "@gr8books/frontend/public-site/landing-page/ui/FeaturesSection";
import { HeroSection } from "@gr8books/frontend/public-site/landing-page/ui/HeroSection";
import { ModulesSection } from "@gr8books/frontend/public-site/landing-page/ui/ModulesSection";
import { PricingSection } from "@gr8books/frontend/public-site/landing-page/ui/PricingSection";
import { SectionReveal } from "@gr8books/frontend/public-site/landing-page/ui/SectionReveal";
import { TestimonialsSection } from "@gr8books/frontend/public-site/landing-page/ui/TestimonialsSection";

export function LandingPage() {
	return (
		<main className="landing-page min-h-screen bg-[#f6f9fc] text-slate-950">
			<SectionReveal>
				<HeroSection />
			</SectionReveal>
			<SectionReveal>
				<ModulesSection />
			</SectionReveal>
			<SectionReveal>
				<FeaturesSection />
			</SectionReveal>
			<SectionReveal>
				<TestimonialsSection />
			</SectionReveal>
			<SectionReveal>
				<PricingSection />
			</SectionReveal>
			<SectionReveal>
				<CallToActionSection />
			</SectionReveal>
			<BackToTopButton />
		</main>
	);
}
