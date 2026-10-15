import { BackToTopButton } from "@/app/src/public-site/landing-page/ui/BackToTopButton";
import { CallToActionSection } from "@/app/src/public-site/landing-page/ui/CallToActionSection";
import { FeaturesSection } from "@/app/src/public-site/landing-page/ui/FeaturesSection";
import { HeroSection } from "@/app/src/public-site/landing-page/ui/HeroSection";
import { ModulesSection } from "@/app/src/public-site/landing-page/ui/ModulesSection";
import { PricingSection } from "@/app/src/public-site/landing-page/ui/PricingSection";
import { SectionReveal } from "@/app/src/public-site/landing-page/ui/SectionReveal";
import { TestimonialsSection } from "@/app/src/public-site/landing-page/ui/TestimonialsSection";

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
