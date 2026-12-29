import React from "react";
import { LogIn, Layers, Gauge } from "lucide-react";
import { Reveal } from "@/components/landing/reveal";

const STEPS = [
  {
    number: "01",
    icon: LogIn,
    title: "Access Your Workspace",
    description:
      "Sign in securely using your email and password or Google OAuth. New shops can register and complete quick workspace onboarding.",
  },
  {
    number: "02",
    icon: Layers,
    title: "Manage Your Business",
    description:
      "Add customers, import Excel records, organize appliance categories, move repair jobs on the Service Board, and create service bills.",
  },
  {
    number: "03",
    icon: Gauge,
    title: "Stay In Control",
    description:
      "Monitor pending repairs, today's visits, repaired jobs, and total service revenue from one centralized dashboard.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-16 sm:py-24 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl mx-auto text-center space-y-3 mb-12 sm:mb-16">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-400">
            How It Works
          </p>
          <h2 className="text-2xl sm:text-4xl font-bold text-slate-100 tracking-tight">
            Simple. Organized. Efficient.
          </h2>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            Get started in minutes without complicated setup or training overhead.
          </p>
        </Reveal>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Subtle connecting line on desktop */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-11 left-[16%] right-[16%] h-px bg-slate-800"
          />

          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <Reveal key={step.number} delay={index * 80} className="relative">
                <div className="h-full p-6 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition-colors flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className="w-10 h-10 rounded-xl bg-indigo-600/15 border border-indigo-500/30 text-indigo-400 flex items-center justify-center relative z-10">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="text-2xl font-extrabold text-slate-700 tracking-tight select-none">
                      {step.number}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-slate-100 tracking-tight">
                      {step.title}
                    </h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
