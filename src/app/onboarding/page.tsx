"use client";

import React, { useState } from "react";
import { completeOnboarding } from "@/lib/actions/onboarding";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Building, Sparkles, CheckCircle2, ArrowRight, Clock, Zap, Crown, Award } from "lucide-react";

export default function OnboardingPage() {
  const router = useRouter();
  const { update } = useSession();
  const [shopName, setShopName] = useState("");
  const [planChoice, setPlanChoice] = useState<"TRIAL" | "MONTHLY" | "PREMIUM" | "ANNUAL">("TRIAL");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim()) {
      setError("Please enter your Repair Shop Name");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await completeOnboarding({ shopName, planChoice });
      if (res?.success) {
        // Refresh NextAuth client session so new shopId & active status are reflected
        await update();
        router.refresh();
        router.push("/dashboard");
      } else {
        setError(res?.error || "Failed to complete onboarding");
      }
    } catch (err: any) {
      console.error("Onboarding error:", err);
      setError(err?.message || "An unexpected error occurred during shop creation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[300px] h-[300px] bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-2xl bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-10 backdrop-blur-xl shadow-2xl relative z-10 space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mx-auto mb-3 shadow-inner">
            <Building className="w-7 h-7" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight flex items-center justify-center gap-2">
            Welcome to SAURX CRM SERVICES <Sparkles className="w-5 h-5 text-indigo-400" />
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
            Set up your shop identity and select a subscription plan to access your isolated workspace.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Step 1: Shop Name */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
              1. ENTER YOUR REPAIR SHOP NAME *
            </label>
            <div className="relative">
              <Building className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g. Radhe Krushna Refrigeration / Rahul Appliance Repairs"
                className="w-full bg-slate-950/70 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-100 pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition"
              />
            </div>
          </div>

          {/* Step 2: Select Plan */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
              2. SELECT YOUR SUBSCRIPTION PLAN *
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Option 1: 15-Day Free Trial */}
              <div
                onClick={() => setPlanChoice("TRIAL")}
                className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                  planChoice === "TRIAL"
                    ? "bg-blue-600/15 border-blue-500 ring-2 ring-blue-500/20"
                    : "bg-slate-950/50 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                    <Clock className="w-4 h-4" /> 15-DAY FREE TRIAL
                  </span>
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      planChoice === "TRIAL"
                        ? "bg-blue-600 border-blue-500 text-white"
                        : "border-slate-700"
                    }`}
                  >
                    {planChoice === "TRIAL" && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                </div>

                <div>
                  <span className="text-2xl font-black text-slate-100">Free</span>
                  <span className="text-xs text-slate-400 block mt-0.5">15 Days Full Access</span>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Start instantly with full customer directory, Kanban service board, and WhatsApp bill creation.
                </p>
              </div>

              {/* Option 2: 1-Month Starter */}
              <div
                onClick={() => setPlanChoice("MONTHLY")}
                className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                  planChoice === "MONTHLY"
                    ? "bg-emerald-600/15 border-emerald-500 ring-2 ring-emerald-500/20"
                    : "bg-slate-950/50 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <Award className="w-4 h-4" /> 1-MONTH STARTER
                  </span>
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      planChoice === "MONTHLY"
                        ? "bg-emerald-600 border-emerald-500 text-white"
                        : "border-slate-700"
                    }`}
                  >
                    {planChoice === "MONTHLY" && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                </div>

                <div>
                  <span className="text-2xl font-black text-emerald-300">30 Days</span>
                  <span className="text-xs text-slate-400 block mt-0.5">Monthly Starter Pass</span>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Ideal for small repair shops looking for month-to-month flexibility and bill tracking.
                </p>
              </div>

              {/* Option 3: 2-Month Premium */}
              <div
                onClick={() => setPlanChoice("PREMIUM")}
                className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                  planChoice === "PREMIUM"
                    ? "bg-indigo-600/20 border-indigo-500 ring-2 ring-indigo-500/20"
                    : "bg-slate-950/50 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-amber-400" /> 2-MONTH PREMIUM
                  </span>
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      planChoice === "PREMIUM"
                        ? "bg-indigo-600 border-indigo-500 text-white"
                        : "border-slate-700"
                    }`}
                  >
                    {planChoice === "PREMIUM" && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                </div>

                <div>
                  <span className="text-2xl font-black text-indigo-300">60 Days</span>
                  <span className="text-xs text-slate-400 block mt-0.5">Full Priority Access</span>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Extended 60-day plan with priority support and unlimited WhatsApp service bills.
                </p>
              </div>

              {/* Option 4: 1-Year Enterprise */}
              <div
                onClick={() => setPlanChoice("ANNUAL")}
                className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                  planChoice === "ANNUAL"
                    ? "bg-purple-600/20 border-purple-500 ring-2 ring-purple-500/20"
                    : "bg-slate-950/50 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                    <Crown className="w-4 h-4 text-purple-400" /> 1-YEAR ENTERPRISE
                  </span>
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      planChoice === "ANNUAL"
                        ? "bg-purple-600 border-purple-500 text-white"
                        : "border-slate-700"
                    }`}
                  >
                    {planChoice === "ANNUAL" && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                </div>

                <div>
                  <span className="text-2xl font-black text-purple-300">365 Days</span>
                  <span className="text-xs text-slate-400 block mt-0.5">1-Year Full Access</span>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Complete annual access with 365 days of uninterrupted service board management.
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 px-6 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-sm rounded-2xl shadow-xl shadow-indigo-600/25 flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Create Shop & Open Dashboard <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
