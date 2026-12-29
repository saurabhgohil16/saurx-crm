import React from "react";
import { CheckCircle2, Shield, Smartphone, Database, Zap } from "lucide-react";
import { Reveal } from "@/components/landing/reveal";

const BENEFITS = [
  {
    icon: Database,
    title: "Centralized Business Information",
    description:
      "Keep customer profiles, job tickets, repair notes, and service bills together instead of scattered across notebooks and chats.",
  },
  {
    icon: Zap,
    title: "Simplified Daily Operations",
    description:
      "Quickly search, filter, and sort customers, move job cards across stages, and generate bills in a few clicks.",
  },
  {
    icon: Smartphone,
    title: "Responsive Across Devices",
    description:
      "Use SaurX CRM comfortably from the shop counter desktop or while checking service visits and bills from a phone.",
  },
  {
    icon: Shield,
    title: "Isolated Multi-Tenant Workspace",
    description:
      "Each business account accesses only its own shop data through authenticated sessions and tenant-scoped server logic.",
  },
];

export function BenefitsSection() {
  return (
    <section
      id="benefits"
      className="py-16 sm:py-24 border-t border-slate-800/70 bg-slate-900/20 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Narrative */}
          <Reveal className="lg:col-span-5 space-y-5">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-400">
              Why SaurX CRM
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold text-slate-100 tracking-tight leading-tight">
              Built for Real Service Workflows, Not Bloated Enterprise Menus.
            </h2>
            <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
              Originally designed around the everyday needs of{" "}
              <span className="text-slate-200 font-medium">
                Radhe Krushna Refrigeration
              </span>
              , SaurX CRM focuses on practical tools that help appliance repair and service shops stay organized.
            </p>

            <ul id="about" className="space-y-3 pt-2 scroll-mt-24">
              {[
                "Consistent dark-mode interface across every module",
                "Real-time repair metrics derived from your shop records",
                "Google OAuth and email/password authentication built in",
                "Branded PDF billing with instant WhatsApp sharing",
              ].map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm text-slate-300"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          {/* Right Benefits Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {BENEFITS.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <Reveal key={benefit.title} delay={index * 60}>
                  <div className="h-full p-6 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition-colors space-y-3">
                    <span className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 text-indigo-400 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </span>
                    <h3 className="text-base font-bold text-slate-100 tracking-tight">
                      {benefit.title}
                    </h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {benefit.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
