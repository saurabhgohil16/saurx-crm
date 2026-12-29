import type { Metadata } from "next";
import { LandingNavbar } from "@/components/landing/landing-navbar";
import { HeroSection } from "@/components/landing/hero-section";
import { ValueStrip } from "@/components/landing/value-strip";
import { FeaturesSection } from "@/components/landing/features-section";
import { ProductShowcase } from "@/components/landing/product-showcase";
import { HowItWorks } from "@/components/landing/how-it-works";
import { BenefitsSection } from "@/components/landing/benefits-section";
import { FinalCTA } from "@/components/landing/final-cta";
import { LandingFooter } from "@/components/landing/landing-footer";

export const metadata: Metadata = {
  title: "SaurX CRM | Smarter Business Management",
  description:
    "Manage customer relationships and organize your business operations with SaurX CRM, a modern business management platform.",
  openGraph: {
    title: "SaurX CRM | Smarter Business Management",
    description:
      "Manage customer relationships, Kanban service workflows, PDF service bills, and WhatsApp summaries with SaurX CRM.",
    type: "website",
    images: ["/logo.png"],
  },
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col overflow-x-hidden">
      <LandingNavbar />
      <main className="flex-1">
        <HeroSection />
        <ValueStrip />
        <FeaturesSection />
        <ProductShowcase />
        <HowItWorks />
        <BenefitsSection />
        <FinalCTA />
      </main>
      <LandingFooter />
    </div>
  );
}
