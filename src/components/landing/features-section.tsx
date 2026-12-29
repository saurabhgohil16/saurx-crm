import React from "react";
import {
  Users,
  Kanban,
  FileText,
  FileSpreadsheet,
  Building2,
  ShieldCheck,
} from "lucide-react";
import { Reveal } from "@/components/landing/reveal";

const FEATURES = [
  {
    icon: Users,
    title: "Customer Directory & History",
    description:
      "Store customer contact details, addresses, appliance categories, parts used, and complete repair histories with search and sorting.",
    accent: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  },
  {
    icon: Kanban,
    title: "Drag-and-Drop Service Board",
    description:
      "Track every repair job visually through New Enquiry, Waiting for Parts, Repaired, and Cancelled stages on a responsive Kanban board.",
    accent: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  },
  {
    icon: FileText,
    title: "Service Bills & WhatsApp Share",
    description:
      "Create service bills, export clean PDF invoices with your shop details, and send direct bill summaries to customers on WhatsApp.",
    accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  {
    icon: FileSpreadsheet,
    title: "Excel Import & Export",
    description:
      "Bring existing customer records into SaurX CRM using bulk Excel imports and export your customer directory whenever needed.",
    accent: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  },
  {
    icon: Building2,
    title: "Shop Profile & Branded Bills",
    description:
      "Configure your business name, tagline, GSTIN, address, phone number, and logo so generated PDF service bills reflect your shop.",
    accent: "text-purple-400 bg-purple-500/10 border-purple-500/20",
  },
  {
    icon: ShieldCheck,
    title: "Secure Multi-Tenant Access",
    description:
      "Sign in with email and password or Google OAuth. Every shop operates in its own isolated workspace protected by authentication guards.",
    accent: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-16 sm:py-24 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl mx-auto text-center space-y-3 mb-12 sm:mb-16">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-400">
            Platform Capabilities
          </p>
          <h2 className="text-2xl sm:text-4xl font-bold text-slate-100 tracking-tight">
            Everything Your Business Needs, In One Place.
          </h2>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            Built directly around the daily tools appliance repair and service businesses use to track jobs, manage customers, and bill faster.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Reveal key={feature.title} delay={index * 60}>
                <div className="h-full p-6 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition-all duration-200 hover:-translate-y-0.5 flex flex-col gap-4">
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${feature.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-base font-bold text-slate-100 tracking-tight">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {feature.description}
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
