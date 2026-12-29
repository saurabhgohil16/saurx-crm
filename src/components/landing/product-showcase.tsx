import React from "react";
import {
  Kanban,
  FileText,
  MessageCircle,
  Download,
  Building2,
  CheckCircle2,
  Clock,
  XCircle,
  Sparkles,
  FileSpreadsheet,
} from "lucide-react";
import { Reveal } from "@/components/landing/reveal";

export function ProductShowcase() {
  return (
    <section className="py-16 sm:py-24 border-t border-slate-800/70 bg-slate-900/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
        <Reveal className="max-w-2xl mx-auto text-center space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-400">
            Product Showcase
          </p>
          <h2 className="text-2xl sm:text-4xl font-bold text-slate-100 tracking-tight">
            Designed Around Your Daily Business Operations.
          </h2>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            Every view mirrors the real SaurX CRM workspace — structured for clarity during busy service days on both desktop and mobile.
          </p>
        </Reveal>

        {/* Primary Showcase: Kanban Service Board Architecture */}
        <Reveal>
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 sm:p-8 shadow-xl">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 pb-5 border-b border-slate-800/80">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-400 uppercase tracking-wider">
                  <Kanban className="w-4 h-4" />
                  Service Board Workflow
                </div>
                <h3 className="text-xl font-bold text-slate-100 tracking-tight">
                  Visual Stage Tracking for Every Repair Job
                </h3>
                <p className="text-sm text-slate-400 max-w-2xl">
                  Move jobs across the four implemented CRM stages with drag-and-drop on desktop or quick stage controls on mobile.
                </p>
              </div>
              <span className="self-start lg:self-auto px-3 py-1 rounded-full bg-slate-950 border border-slate-800 text-[11px] font-medium text-slate-400">
                Kanban Pipeline Stages
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  stage: "New Enquiry",
                  icon: Sparkles,
                  tone: "text-blue-400 bg-blue-500/10 border-blue-500/20",
                  dot: "bg-blue-400",
                  desc: "Incoming service requests waiting for inspection or scheduling.",
                },
                {
                  stage: "Waiting for Parts",
                  icon: Clock,
                  tone: "text-amber-400 bg-amber-500/10 border-amber-500/20",
                  dot: "bg-amber-400",
                  desc: "Jobs paused until replacement components arrive.",
                },
                {
                  stage: "Repaired",
                  icon: CheckCircle2,
                  tone: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
                  dot: "bg-emerald-400",
                  desc: "Completed appliance repairs ready for billing and delivery.",
                },
                {
                  stage: "Cancelled",
                  icon: XCircle,
                  tone: "text-red-400 bg-red-500/10 border-red-500/20",
                  dot: "bg-red-400",
                  desc: "Closed enquiries kept cleanly for historical reference.",
                },
              ].map((col) => {
                const Icon = col.icon;
                return (
                  <div
                    key={col.stage}
                    className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-200">
                        <span className={`w-2 h-2 rounded-full ${col.dot}`} aria-hidden="true" />
                        {col.stage}
                      </span>
                      <span className={`w-7 h-7 rounded-lg border flex items-center justify-center ${col.tone}`}>
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <div className="rounded-lg bg-slate-900/90 border border-slate-800/80 p-3 text-xs text-slate-400 leading-relaxed">
                      {col.desc}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Secondary Side-by-Side Previews */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Billing & WhatsApp */}
          <Reveal delay={60}>
            <div className="h-full rounded-2xl bg-slate-900/90 border border-slate-800 p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                  <FileText className="w-4 h-4" />
                  Billing &amp; Messaging
                </div>
                <h3 className="text-xl font-bold text-slate-100 tracking-tight">
                  PDF Service Bills &amp; Direct WhatsApp Summaries
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Generate branded PDF invoices using your saved shop profile and send formatted bill details straight to your customer&apos;s WhatsApp number with payment status.
                </p>
              </div>

              <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs border-b border-slate-800/80 pb-2.5">
                  <span className="font-semibold text-slate-200">Service Bill Actions</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold">
                    PAID / PENDING
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-medium text-slate-200">
                    <Download className="w-4 h-4 text-indigo-400 shrink-0" />
                    Export PDF Invoice
                  </div>
                  <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-emerald-600/15 border border-emerald-500/30 text-xs font-medium text-emerald-300">
                    <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    Send via WhatsApp
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Shop Profile & Excel Tools */}
          <Reveal delay={120}>
            <div className="h-full rounded-2xl bg-slate-900/90 border border-slate-800 p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-400 uppercase tracking-wider">
                  <FileSpreadsheet className="w-4 h-4" />
                  Data &amp; Identity
                </div>
                <h3 className="text-xl font-bold text-slate-100 tracking-tight">
                  Excel Data Portability &amp; Shop Branding
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Import or export customer sheets in Excel format, organize appliance categories, and customize your shop logo, GSTIN, address, and tagline for every invoice.
                </p>
              </div>

              <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs border-b border-slate-800/80 pb-2.5">
                  <span className="font-semibold text-slate-200">Shop Setup &amp; Portability</span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] font-bold">
                    Multi-Tenant
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-medium text-slate-200">
                    <Building2 className="w-4 h-4 text-purple-400 shrink-0" />
                    Custom Logo &amp; GSTIN
                  </div>
                  <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-medium text-slate-200">
                    <FileSpreadsheet className="w-4 h-4 text-blue-400 shrink-0" />
                    Excel Import / Export
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
