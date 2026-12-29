import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  LayoutDashboard,
  Users,
  Kanban,
  FileText,
  Building2,
  Wrench,
  Calendar,
  CheckCircle2,
  IndianRupee,
  Plus,
} from "lucide-react";

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28 scroll-mt-20"
    >
      {/* Subtle ambient background accent matching existing auth screens */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[680px] h-[360px] bg-indigo-600/12 rounded-full blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Copy */}
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-xs font-medium text-slate-300 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400" aria-hidden="true" />
            <span>Built for Radhe Krushna Refrigeration &amp; Service Teams</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-100 tracking-tight leading-[1.12]">
            Manage Your Business.{" "}
            <span className="text-indigo-400">Build Better Relationships.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-400 leading-relaxed max-w-2xl mx-auto">
            A smarter way to manage customers, organize service jobs on a Kanban board, and send professional bills via PDF or WhatsApp — all from one connected CRM platform.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/login"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-600/20 transition-all inline-flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              Access Your CRM
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#features"
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-slate-700 text-sm font-semibold transition-all inline-flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Explore Features
            </a>
          </div>
        </div>

        {/* Authentic Dashboard Workspace Preview */}
        <div className="mt-12 sm:mt-16 max-w-5xl mx-auto">
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl shadow-slate-950/80 overflow-hidden backdrop-blur-md">
            {/* Browser/App Frame Top Bar */}
            <div className="px-4 py-3 bg-slate-950/90 border-b border-slate-800/80 flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
              </div>
              <div className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-medium text-slate-400 truncate">
                SaurX CRM — Workspace Preview
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-400 hidden sm:inline">
                Overview
              </span>
            </div>

            {/* Real Sidebar + Dashboard Structure */}
            <div className="grid grid-cols-1 md:grid-cols-[210px_1fr] bg-slate-950">
              {/* Mini Sidebar */}
              <div className="hidden md:flex flex-col border-r border-slate-800/80 bg-slate-900/95 p-4 justify-between">
                <div className="space-y-5">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800/80">
                    <span className="w-8 h-8 rounded-lg bg-white/95 p-1 flex items-center justify-center shrink-0">
                      <Image
                        src="/logo.png"
                        alt="SaurX CRM icon"
                        width={24}
                        height={24}
                        className="w-6 h-6 object-contain"
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-100 truncate">SAURX CRM</p>
                      <p className="text-[9px] uppercase font-semibold text-indigo-400 tracking-wider truncate">
                        Appliance Repair CRM
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    {[
                      { label: "Overview", icon: LayoutDashboard, active: true },
                      { label: "Customers", icon: Users, active: false },
                      { label: "Service Board", icon: Kanban, active: false },
                      { label: "Service Bills", icon: FileText, active: false },
                      { label: "Shop Profile", icon: Building2, active: false },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.label}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium ${
                            item.active
                              ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/30"
                              : "text-slate-400"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span>{item.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <p className="text-[10px] text-slate-500 pt-4 border-t border-slate-800/60 text-center">
                  Powered by <span className="font-semibold text-indigo-400">SaurX</span>
                </p>
              </div>

              {/* Main Overview Area (mirrors src/app/dashboard/page.tsx) */}
              <div className="p-4 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <p className="text-base sm:text-lg font-bold text-slate-100 tracking-tight">
                      Appliance Service Overview
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
                      Real-time repair metrics, service boards, and customer management.
                    </p>
                  </div>
                  <span className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-[11px] font-semibold inline-flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5" />
                    Add New Customer
                  </span>
                </div>

                {/* 4 Metric Modules (exact categories from dashboard/page.tsx, no invented numbers) */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 truncate">
                        Pending Repairs
                      </span>
                      <span className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                        <Wrench className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm font-bold text-amber-400">Live Count</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Active repair jobs</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 truncate">
                        Today&apos;s Visits
                      </span>
                      <span className="w-7 h-7 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
                        <Calendar className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm font-bold text-slate-100">Scheduled</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Scheduled for today</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 truncate">
                        Repaired Jobs
                      </span>
                      <span className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm font-bold text-emerald-400">Completed</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Total jobs repaired</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 truncate">
                        Total Revenue
                      </span>
                      <span className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                        <IndianRupee className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm font-bold text-indigo-400">Billed INR</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Total service bills</p>
                  </div>
                </div>

                {/* 3 Module Quick Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                      <Users className="w-3.5 h-3.5 text-indigo-400" />
                      Customer Directory
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Job tickets, appliances, parts used, and full repair history.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                      <Kanban className="w-3.5 h-3.5 text-indigo-400" />
                      Service Board
                    </div>
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        New Enquiry
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Repaired
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                      <FileText className="w-3.5 h-3.5 text-emerald-400" />
                      Service Bills
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      PDF invoices and instant WhatsApp bill summaries.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
