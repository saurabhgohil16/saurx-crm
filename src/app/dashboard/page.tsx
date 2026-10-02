export const dynamic = 'force-dynamic';
export const revalidate = 0;

import React from "react";
import Link from "next/link";
import { getDashboardMetrics } from "@/lib/actions/dashboard";
import { getCategories } from "@/lib/actions/categories";
import { OverviewHeader } from "@/components/dashboard/overview-header";
import {
  Users,
  IndianRupee,
  Wrench,
  Calendar,
  CheckCircle2,
  Briefcase,
  ArrowRight,
  FileText,
} from "lucide-react";



export default async function DashboardOverviewPage() {
  const [metricsRes, categoriesRes] = await Promise.all([
    getDashboardMetrics(),
    getCategories(),
  ]);

  const metrics = metricsRes.data || {
    totalPendingRepairs: 0,
    todaysVisits: 0,
    repairedCount: 0,
    totalCustomers: 0,
    monthlyRevenue: 0,
  };

  const categories = categoriesRes.data || [];

  return (
    <div className="space-y-8">
      {/* Header with direct Add Customer Modal */}
      <OverviewHeader categories={categories} />

      {/* Real-Time Dashboard Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Pending Repairs */}
        <div className="p-4 md:p-5 rounded-2xl bg-slate-900/90 border border-slate-800 backdrop-blur-md relative overflow-hidden group min-w-0">
          <div className="flex items-center justify-between min-w-0">
            <span className="text-[10px] md:text-xs font-semibold text-slate-400 uppercase tracking-wider truncate">
              Pending Repairs
            </span>
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
              <Wrench className="w-4 h-4 md:w-5 md:h-5" />
            </div>
          </div>
          <div className="mt-3 md:mt-4 min-w-0">
            <span className="text-2xl md:text-3xl font-bold text-amber-400 truncate block">
              {metrics.totalPendingRepairs}
            </span>
            <span className="text-[11px] text-slate-500 block mt-1 truncate">Active repair jobs</span>
          </div>
        </div>

        {/* Today's Service Visits */}
        <div className="p-4 md:p-5 rounded-2xl bg-slate-900/90 border border-slate-800 backdrop-blur-md relative overflow-hidden group min-w-0">
          <div className="flex items-center justify-between min-w-0">
            <span className="text-[10px] md:text-xs font-semibold text-slate-400 uppercase tracking-wider truncate">
              Today's Visits
            </span>
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
              <Calendar className="w-4 h-4 md:w-5 md:h-5" />
            </div>
          </div>
          <div className="mt-3 md:mt-4 min-w-0">
            <span className="text-2xl md:text-3xl font-bold text-slate-100 truncate block">
              {metrics.todaysVisits}
            </span>
            <span className="text-[11px] text-slate-500 block mt-1 truncate">Scheduled for today</span>
          </div>
        </div>

        {/* Completed / Repaired Jobs */}
        <div className="p-4 md:p-5 rounded-2xl bg-slate-900/90 border border-slate-800 backdrop-blur-md relative overflow-hidden group min-w-0">
          <div className="flex items-center justify-between min-w-0">
            <span className="text-[10px] md:text-xs font-semibold text-slate-400 uppercase tracking-wider truncate">
              Repaired Jobs
            </span>
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
              <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" />
            </div>
          </div>
          <div className="mt-3 md:mt-4 min-w-0">
            <span className="text-2xl md:text-3xl font-bold text-emerald-400 truncate block">
              {metrics.repairedCount}
            </span>
            <span className="text-[11px] text-slate-500 block mt-1 truncate">Total jobs repaired</span>
          </div>
        </div>

        {/* Total Service Revenue */}
        <div className="p-4 md:p-5 rounded-2xl bg-slate-900/90 border border-slate-800 backdrop-blur-md relative overflow-hidden group min-w-0">
          <div className="flex items-center justify-between min-w-0">
            <span className="text-[10px] md:text-xs font-semibold text-slate-400 uppercase tracking-wider truncate">
              Total Revenue
            </span>
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
              <IndianRupee className="w-4 h-4 md:w-5 md:h-5" />
            </div>
          </div>
          <div className="mt-3 md:mt-4 min-w-0">
            <span className="text-2xl md:text-3xl font-bold text-indigo-400 truncate block">
              ₹{(metrics.monthlyRevenue || 0).toLocaleString("en-IN")}
            </span>
            <span className="text-[11px] text-slate-500 block mt-1 truncate">Total service bills</span>
          </div>
        </div>
      </div>

      {/* Quick Navigation Sections */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Customer Directory Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-slate-700 transition">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-slate-200 flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-400" /> Customer Directory
              </h3>
              <span className="text-xs bg-slate-800 text-slate-400 px-2.5 py-1 rounded-full border border-slate-700">
                {metrics.totalCustomers} Customers
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              View customer job tickets, phone numbers, addresses, appliance types, parts used, and full repair history.
            </p>
          </div>
          <Link
            href="/dashboard/clients"
            className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            Open Customer Directory <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Service Board Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-slate-700 transition">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-slate-200 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-indigo-400" /> Service Board
              </h3>
              <span className="text-xs bg-slate-800 text-slate-400 px-2.5 py-1 rounded-full border border-slate-700">
                Kanban Board
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Track repair progress through New Enquiry, Waiting for Parts, Repaired, and Cancelled stages.
            </p>
          </div>
          <Link
            href="/dashboard/pipeline"
            className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            Open Service Board <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Service Bills Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-slate-700 transition">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-slate-200 flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-400" /> Service Bills
              </h3>
              <span className="text-xs bg-slate-800 text-slate-400 px-2.5 py-1 rounded-full border border-slate-700">
                Billing & WhatsApp
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Create service bills for customers, export PDF invoices, and send direct bill details via WhatsApp.
            </p>
          </div>
          <Link
            href="/dashboard/invoices"
            className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            Manage Service Bills <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
